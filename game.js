(function(D){
'use strict'
const {STONE,SAND,WATER,FIRE,STEAM,WOOD,ICE,VENT,COLD,OIL,ACID,MIST,SPORE,FROST,LAVA,W,H,icon,base,rares,colors,names,info}=D
const $=id=>document.getElementById(id),html=(id,value)=>{$(id).innerHTML=value}
const pad=x=>String(x).padStart(2,'0')
const field=$('field'),ctx=field.getContext('2d'),modal=$('modal')
const key='dustfall.1',load=(k,def)=>{try{return JSON.parse(localStorage.getItem(key+k))??def}catch{return def}}
const prefs=load('.prefs',{sound:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches}),records=load('.records',{won:0,best:0,seen:[],perfect:0})
const seed=()=>1+Math.floor(Math.random()*999999)
const fresh=(s=seed())=>({seed:s,depth:0,id:0,path:[0],hp:3,inventory:base.slice(),bonuses:{},relics:[],phase:'play',hints:0,strokes:0})
let run=load('',null)||fresh(),lab=false,backup,world,inventory,history=[],isPaused=false,speed=1,tool=STONE,radius=1
const sizes=D.sizes
let straight=false,touching=false,normalGuide
let cursor=null,stroke=null,tipTimer,timer,winTimer,lastStage=0,saveTimer,canClose=true,moveTime=0,noSave=false
// Keep the old speaker preference as a master switch. In particular an
// upgrade must never start music for someone who had muted the game.
prefs.music??=65
prefs.effects??=true
if(!D.songs[prefs.track])prefs.track=null
let ac,effects,player,theme=0,sceneSong=0,playing=prefs.track??0,background=document.hidden
function mix(){
 const active=prefs.sound&&!background
 if(ac){
   effects.gain.setTargetAtTime(active&&prefs.effects?1:0,ac.currentTime,.012)
   if(active&&prefs.music&&!player)player=D.soundtrack(ac,id=>{playing=id;musicLabels()})
   player?.set(playing,prefs.track!==null,active?prefs.music/100:0)
 }
 musicLabels()
}
function audioStart(){
 if(!prefs.sound||background)return
 try{
   if(!ac){
     ac=new (window.AudioContext||window.webkitAudioContext)()
     effects=ac.createGain();effects.connect(ac.destination)
     mix()
   }
   if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{})
 }catch{}
}
function musicScene(index){
 if(index===theme)return
 theme=index
 if(prefs.track===null){playing=index;mix()}
}
function musicLabels(){
 const current=D.songs[playing],off=!prefs.music||!prefs.sound
 for(const id of ['audio','homeAudio']){
   const btn=$(id),action=prefs.sound?'Mute all audio':'Enable audio'
   if(btn.dataset.tip!==action){
     html(id,icon(prefs.sound?'sound':'mute',id==='audio'?21:20))
     btn.dataset.tip=action;btn.setAttribute('aria-label',action)
   }
 }
 if($('musicBox'))$('musicBox').textContent=off?'Off':prefs.music+'%'
 if(!$('trackName'))return
 $('trackName').textContent=current.title
 $('musicStatus').textContent=!prefs.sound?'All audio muted':off?'Music off':prefs.track===null?'Following the map':'Repeat this song'
 $('musicVolume').value=prefs.music
 $('volReadout').textContent=prefs.music+'%'
 $('mixMute').innerHTML=icon(off?'mute':'sound',21)
 $('mixMute').setAttribute('aria-label',off?'Turn music on':'Mute music')
 $('autoSong').setAttribute('aria-pressed',prefs.track===null)
 for(const btn of modal.querySelectorAll('[data-song]')){
   btn.setAttribute('aria-pressed',+btn.dataset.song===prefs.track)
   btn.classList.toggle('playing',+btn.dataset.song===playing&&!off)
 }
}
function musicBox(back=close){
 const list=D.songs.map((s,i)=>'<button data-song="'+i+'">'+icon([SPORE,D.CRYSTAL,D.EMBER,D.DYNAMO,MIST][i],24)+'<span>'+s.title+'<small>'+s.scene+'</small></span><i></i></button>').join('')
 show('Dustfall · Original score','Music box',
   '<div class="mixer"><div class="nowPlaying"><small id="musicStatus"></small><b id="trackName"></b></div>'+
   '<div class="volume"><button id="mixMute"></button><input id="musicVolume" aria-label="Music volume" type="range" min="0" max="100" step="1"><output for="musicVolume" id="volReadout"></output></div>'+
   '<div class="tunes"><button id="autoSong">'+icon('map',22)+'<span>Follow the map<small>Start each area with its theme</small></span>'+icon('check',18)+'</button>'+list+'</div></div>',[['Back',back]])
 const apply=()=>{
   if(prefs.music)prefs.sound=true
   audioStart();mix();store('.prefs',prefs)
 }
 const enable=()=>{prefs.music||=prefs.lastMusic||65;apply()}
 $('musicVolume').oninput=e=>{prefs.music=+e.target.value;if(prefs.music)prefs.lastMusic=prefs.music;apply()}
 $('mixMute').onclick=()=>{
   if(prefs.sound&&prefs.music){prefs.lastMusic=prefs.music;prefs.music=0;apply()}
   else enable()
 }
 $('autoSong').onclick=()=>{prefs.track=null;playing=theme;enable()}
 for(const btn of modal.querySelectorAll('[data-song]'))btn.onclick=()=>{
   prefs.track=playing=+btn.dataset.song;enable()
 }
 musicLabels()
}
function tone(freq,duration=.14,delay=0,amp=.042,wave='sine'){
 if(!prefs.sound||!prefs.effects||!ac||background)return
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type=wave;o.frequency.value=freq;g.gain.setValueAtTime(.0001,t)
 g.gain.exponentialRampToValueAtTime(amp,t+.013);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g);g.connect(effects);o.start(t);o.stop(t+duration+.01)
}
function arp(notes,b=.11){notes.forEach((n,i)=>{tone(n,.62,b*i);tone(n*2,.27,b*i,.012,'triangle')})}
function notify(msg,duration=2600){
 clearTimeout(timer);$('notice').textContent=msg;$('notice').classList.add('on')
 timer=setTimeout(()=>$('notice').classList.remove('on'),duration)
}
function store(k,data){
 try{localStorage.setItem(key+k,JSON.stringify(data))}catch{if(!noSave)notify('Storage unavailable · This session will not save');noSave=true}
}
// Daily progress is independent of the long descent. A day already in play
// stays valid after midnight, and starting the next card rolls the date over.
let daily=load('.daily',null),dailyHint=false,armed='',aim=null
const inDaily=()=>lab&&D.isDailyRoom(practice)
const inPractice=()=>lab&&practice>=30&&practice<=35
const inEclipse=()=>lab&&!!D.eclipses[practice-45]
const inShop=()=>lab?inPractice()||inEclipse():run.id>=30
const roomName=id=>id>=30?D.plans[id-30][0]:D.titles[id]
const intro=()=>!lab&&run.id===0&&!records.best&&!world.moves&&!world.won&&!stroke
const atHome=()=>!$('home').hidden
const sigils=Object.keys(D.powers)
const hName=()=>cachedTrial?(D.isDailyRoom(cachedTrial.practice)||D.eclipses[cachedTrial.practice-45]?'daily':cachedTrial.practice>=30?'workshop':'trial'):'run'
function homeMenu(){
 if(lab){
   if(inDaily())save()
   if(cachedTrial)toggleLab()
   toggleLab()
 }
 finish();save();clearPower();close()
 $('home').hidden=false;$('game').hidden=true
 const active=run.depth>0||run.strokes>0||run.phase!=='play'
 const entry=(img,title,subtitle)=>icon(img,34)+'<span><b>'+title+'</b><small>'+subtitle+'</small></span>'+icon('next',20)
 html('playRun',entry('hour',active?'Continue descent':'Campaign map',active?(run.phase==='route'?'Choose your next path':'Chamber '+pad(run.depth+1)+' · '+roomName(run.id)):'8 chambers · Branching paths'))
 const day=D.dayNumber(),same=daily?.day===day
 const n=same?daily.best.filter(Boolean).length:0
 html('playDaily',entry('sun','Daily Drift',n===3?(daily.eclipse?'Eclipse sealed':'Bonus unlocked')+' · '+totalStars()+' / 9':n?'Continue · '+n+' / 3 cleared':'3 daily puzzles · '+dateText(day)))
 html('records','<span>'+icon('crystal',15)+records.finds.length+' / '+D.recipes.length+' mixes</span><i></i><span>'+icon('trial',15)+records.trials.length+' / 6 trials</span><i></i><span>'+icon(FIRE,15)+streak(day)+' day streak</span>')
 musicScene(0);musicLabels()
 D.sanctuary.render(performance.now(),prefs.motion)
}
function leaveHome(){
 $('home').hidden=true;$('game').hidden=false
}
function homeInit(){
 D.sanctuary.init(t=>tone(392+sigils.length+t*41,.35))
 html('wordmark',icon('logo',90))
 html('playLab',icon('flask',25)+'Lab')
 html('playTrials',icon('trial',25)+'Trials')
 html('playShop',icon('gear',25)+'Workshop')
 $('playShop').onclick=()=>workshopMap()
 html('homeHelp',icon('book',23))
 $('homeHelp').onclick=()=>show('Field guide','How to play','<div class="fieldbook">'+
   '<div class="row">'+icon(STONE,30)+'<span><h3>Draw a path</h3><p>Pick a material, then drag in the cavern. Try a downhill stone bridge to catch the first spring.</p></span></div>'+
   '<div class="row">'+icon(SPORE,30)+'<span><h3>Feed the altar</h3><p>Follow the golden arrow. Fill its bar to open the next gate. Violet borders block your brush. Moving particles can cross.</p></span></div>'+
   '<div class="row">'+icon('wind',30)+'<span><h3>Play with powers</h3><p>Choose a relic after your second chamber. Practice its power in the Lab or play three daily puzzles.</p></span></div>'+
   '<div class="row">'+icon('undo',23)+'<span><h3>Experiment freely</h3><p>Pause to draw, undo a stroke or reset the room. Try a live example in Lab → Mixes.</p></span></div></div>',[['Back',close],['Play',()=>{close();startCampaign()}]])
 html('homeMusic',icon('music',21))
 $('homeMusic').onclick=()=>musicBox()
 $('homeAudio').onclick=toggleSound
 $('playRun').onclick=startCampaign
 $('playLab').onclick=()=>{leaveHome();playOutside(14)}
 $('playDaily').onclick=()=>dailyMap()
 $('playTrials').onclick=()=>masterTrials()
}
function helpPower(){
 if(inShop()){workshopHud();return}
 const help=armed?D.powers[armed].short:''
 const first=intro()
 $('coach').hidden=!help&&!first
 $('coach').textContent=help||(first?'Drag Stone down the dotted path':'')
 $('coach').classList.toggle('aimHelp',!!help)
}
function clearPower(){
 armed='';aim=null
}
function setPower(id){
 if(!id||!world.charges[id])return
 finish()
 armed=armed===id?'':id;aim=null
 if(armed)tone(id==='wind'?587:id==='sun'?440:740,.25)
 powerButtons()
}
function powerButtons(){
 const list=sigils.filter(id=>world.charges[id]!=null)
 if(!world.charges[armed])clearPower()
 const bar=$('powers')
 bar.hidden=!list.length
 $('game').classList.toggle('hasPower',!!list.length)
 html('powers',list.map(id=>{
   const p=D.powers[id],n=world.charges[id]
   return '<button class="spell" aria-pressed="'+(armed===id)+'" style="--tone:'+p.color+'" data-power="'+id+'" data-tip="'+p.name+' · '+p.desc+'" '+(!n?'disabled':'')+'>'+icon(id,22)+'<span>'+p.name+'</span><b>'+(n===Infinity?'∞':n)+'</b></button>'
 }).join(''))
 for(const b of bar.children)b.onclick=()=>setPower(b.dataset.power)
 for(const el of $('belt').children){
   const match=!armed&&+el.dataset.tool===tool
   el.classList.toggle('picked',match);el.setAttribute('aria-pressed',match)
 }
 $('erase').classList.toggle('picked',!armed&&!tool)
 $('erase').setAttribute('aria-pressed',!armed&&!tool)
 helpPower();labInfo()
}
function releasePower(pos){
 const s=aim
 if(!s)return
 aim=null
 const previous=world.snapshot()
 const error=world.cast(armed,s.x,s.y,pos.x,pos.y)
 if(error){notify(error,1750);return}
 history.push(previous);if(history.length>20)history.shift()
 world.moves++
 if(!lab)run.strokes++
 if(armed==='wind')arp([392,523,784],.06)
 else if(armed==='sun')arp([165,330,659],.05)
 else arp([659,440,988],.09)
 clearPower();powerButtons();update();queueSave()
 if(isPaused)notify('Cast ready · Resume to see it move',1600)
}
function previewPower(){
 if(!armed||!cursor)return null
 const a=aim||cursor
 if(!aim&&armed!=='sun')return null
 return world.aim(armed,a.x,a.y,cursor.x,cursor.y)
}
const dateText=day=>new Date(day*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
const streak=day=>records.lastDaily>=day-1?(records.streak||0):0
const totalStars=()=>daily.best.reduce((n,r)=>n+(r?.stars||0),0)
const stars=n=>'<span class="stars" aria-label="'+n+' of 3 stars">'+[1,2,3].map(i=>'<i class="'+(i<=n?'lit':'')+'">'+icon('star',21)+'</i>').join('')+'</span>'
function ensureDaily(){
 const day=D.dayNumber()
 if(!daily||daily.day!==day){
   if(daily&&daily.day<day&&daily.best.some(Boolean))logDaily()
   daily={day,best:[null,null,null]}
   store('.daily',daily)
 }
}
function sideTask(){
 const el=$('contract'),t=world.level.contract
 el.hidden=!t
 if(!t)return
 const earned=world.fulfilled
 el.classList.toggle('earned',earned)
 html('contract',icon(earned?'check':'star',16)+(earned?'Shard secured':D.tasks[t][0])+(earned?'':icon(t,19)))
 el.dataset.tip=earned?'Finish the room to bank your shard.':'Optional · '+D.tasks[t][1]
 el.onclick=()=>show('Optional · Earn a shard',D.tasks[t][0],'<div class="bigIcon">'+icon(t,43)+'</div><p>'+D.tasks[t][1]+'</p><div class="panel"><p>'+(earned?'Reaction complete. Finish the room to bank this shard.':'Finish the room after this reaction to earn a shard. Spend one to refresh your choices, or two to restore a heart.')+'</p></div>',[['Back',close]])
}
function progress(){
 const hud=$('dailyHud')
 hud.hidden=!inDaily()
 if(hud.hidden)return
 const n=world.moves,par=world.level.par
 // Most update calls are particle counts. Limit DOM work to score changes.
 const key=[practice,world.stage,n,dailyHint].join('-')
 if(hud.dataset.state===key)return
 hud.dataset.state=key
 hud.innerHTML=D.almanac.trail(world.goals,world.stage,17)+'<i></i>'+icon('star',14)+'<span>'+n+' / '+par+'<span class="strokeLabel"> strokes</span></span>'+(dailyHint?icon('bulb',16):'')
 hud.onclick=allow(()=>show('Daily Drift · Room '+(D.dailyRoute(daily.day).indexOf(practice)+1),world.level.title,
   D.almanac.checklist(world)+'<p class="dayRules">'+n+' strokes · Par '+par+' · '+(dailyHint?'Hint used':'No hints')+'</p>',[['Resume',close]]))
}
function dailyMap(result=false){
 if(!inDaily()&&!inEclipse()&&!result)ensureDaily()
 const route=D.dailyRoute(daily.day),done=daily.best.every(Boolean)
 const n=daily.best.filter(Boolean).length,rooms=route.map(id=>D.dailyRoom(id,daily.day))
 const upgraded=rooms.findIndex((l,i)=>daily.best[i]&&(daily.best[i].revision||1)<l.revision)
 const cards=rooms.map((l,i)=>D.almanac.card(l,i,i>n,daily.best[i],inDaily()&&l.id===practice&&!world.won,
   daily.best[i]&&(daily.best[i].revision||1)<l.revision,stars)).join('')
 const actions=[]
 if(result||inDaily()||inEclipse())actions.push(['Return to run',toggleLab])
 else actions.push(['Back',pendingChoice()?phase:close])
 if(upgraded!==-1)actions.push(['Replay '+rooms[upgraded].title,()=>openDaily(upgraded)])
 if(done)actions.push(['Share result',shareDaily])
 else actions.push([inDaily()&&route[n]===practice?'Resume':'Play room '+(n+1),()=>openDaily(n)])
 const sub=done?'Daily complete · '+totalStars()+' / 9 stars · '+streak(daily.day)+' day streak':'Three rooms · One shared challenge each day'
 const note=upgraded!==-1?'We rebuilt '+rooms[upgraded].title+'. Your earned stars are safe.':'Earn a star for solving, one for meeting par and one for playing without hints. Undo is free.'
 const calendar=done||records.lastDaily?D.almanac.week(daily,records):''
 show(dateText(daily.day)+' · Resets at 00:00 UTC','Daily Drift','<p>'+sub+'</p><div class="choices driftCards">'+cards+'</div>'+calendar+(done?eclipseEntry():'')+(done&&upgraded===-1?'':'<p class="dayRules">'+note+'</p>'),actions,!result&&!pendingChoice(),true)
 if(done)$('eclipseEntry').onclick=()=>eclipseBrief(result)
 for(const b of modal.querySelectorAll('[data-index]'))b.onclick=()=>openDaily(+b.dataset.index)
}
function openDaily(i){
 const id=D.dailyRoute(daily.day)[i]
 if(inDaily()&&id===practice&&!world.won){close();return}
 if(inDaily()&&!world.won)save()
 const saved=load('.driftBoard',null)
 leaveHome();playOutside(id)
 if(saved?.day===daily.day&&saved.id===id&&!saved.s.lost&&!daily.best[i]){
   if((saved.revision||1)===world.level.revision){
     unpack(world,saved.s);isPaused=saved.isPaused;tool=saved.tool;radius=saved.radius
     dailyHint=saved.hinted;lastStage=world.stage;clearPower();select(tool,false);hud();controls()
     if(saved.armed&&world.charges[saved.armed])setPower(saved.armed)
   }else notify('New layout · This room starts fresh. Your stars are safe.',3800)
 }
 arp([392,494,587])
}
function logDaily(){
 records.driftLog??={}
 records.driftLog[daily.day]=daily.best
 if(daily.eclipse){
   records.eclipseLog??={}
   records.eclipseLog[daily.day]=daily.eclipse.moves
 }
 for(const day in records.eclipseLog)if(Number(day)<daily.day-6)delete records.eclipseLog[day]
 for(const day in records.driftLog)if(Number(day)<daily.day-6)delete records.driftLog[day]
 records.bestStreak=Math.max(records.bestStreak||0,records.streak||0)
 store('.records',records)
}
function dailyWin(){
 const i=D.dailyRoute(daily.day).indexOf(practice),old=daily.best[i]
 const {par,revision}=world.level,moves=world.moves,score=1+Number(!dailyHint)+Number(moves<=par)
 if(!old||old.stars<score||old.stars===score&&(old.moves>moves||(old.revision||1)<revision))
   daily.best[i]={moves,stars:score,revision}
 else if((old.revision||1)<revision){old.revision=revision;old.legacy=true}
 store('.daily',daily)
 const done=daily.best.every(Boolean)
 if(done&&(!records.lastDaily||records.lastDaily<daily.day)){
   records.streak=records.lastDaily===daily.day-1?(records.streak||0)+1:1
   records.lastDaily=daily.day
 }
 logDaily()
 arp([392,523,659,784,1046],.09)
 winTimer=setTimeout(()=>{
   const actions=[['Play again',()=>start()],['Daily map',()=>dailyMap(true)]]
   if(done)actions.push(['Share result',shareDaily])
   else actions.push(['Next room',()=>openDaily(daily.best.findIndex(r=>!r))])
   const badges=[['Solved',true],['Par '+par,moves<=par],['No hints',!dailyHint]].map(([name,earned])=>'<span class="'+(earned?'earned':'')+'">'+icon(earned?'check':'minus',13)+name+'</span>').join('')
   const stat=done?totalStars()+' / 9 stars · '+streak(daily.day)+' day streak':'Best so far · '+totalStars()+' / 9 stars'
   show('Daily Drift · Room '+(i+1)+' / 3',done?'Daily complete':world.level.title,
     '<div class="dayWin">'+stars(score)+'</div><div class="dayBadges">'+badges+'</div><p>'+moves+' strokes · '+stat+'</p>'+
     (done?D.almanac.week(daily,records)+eclipseEntry():'<div class="panel">'+daily.best.map((r,j)=>'<div class="row">'+icon(r?'check':'lock',16)+'<span>'+D.dailyRoom(D.dailyRoute(daily.day)[j],daily.day).title+'</span>'+stars(r?.stars||0)+'</div>').join('')+'</div>'),actions,false)
   if(done)$('eclipseEntry').onclick=()=>eclipseBrief(true)
 },820)
}
async function shareDaily(){
 const rooms=D.dailyRoute(daily.day).map(id=>D.dailyRoom(id,daily.day))
 const previous=daily.best.some((r,i)=>r.legacy||(r.revision||1)<rooms[i].revision)
 const grid=daily.best.map(({stars,moves},i)=>{
   const tile=['🟩','🟪','🟧'][i]
   // Old layouts may have had different pars. Show only banked star counts then.
   if(previous)return tile.repeat(stars)+'⬛'.repeat(3-stars)
   const par=moves<=rooms[i].par
   const noHints=stars===3||(stars===2&&!par)
   return tile+(par?tile:'⬛')+(noHints?tile:'⬛')
 })
 const result=['Dustfall · Daily Drift · '+D.dayLabel(daily.day),
   ...grid,
   ...(previous?[]:['Solved · Par · No hints']),
   '⭐ '+totalStars()+'/9 stars · '+(previous?'Includes a previous layout':daily.best.reduce((n,r)=>n+r.moves,0)+' strokes'),
   ...(daily.eclipse?['🌘 Eclipse sealed · '+daily.eclipse.moves+' strokes']:[]),
   'https://lukehart54.github.io/dustfall/#daily'].join('\n')
 const btn=modal.querySelector('.buttons button:last-child')
 try{
   await navigator.clipboard.writeText(result)
   btn.textContent='Copied!'
 }catch{
   const el=document.createElement('textarea');el.value=result;el.className='shareText';el.readOnly=true
   el.rows=result.split('\n').length+2;el.setAttribute('aria-label','Daily Drift result')
   modal.querySelector('.shareText')?.remove();$('inside').append(el);el.focus();el.select()
 }
}

// The Eclipse has its own draft and best design. It never changes the
// three room scores, the streak or the Workshop's personal bests.
function eclipseDraft(){
 const saved=load('.eclipse',null)
 return saved?.day===daily.day?saved.plan:[]
}
function eclipseEntry(){
 const l=D.workshop(D.eclipseId(daily.day)),best=daily.eclipse
 const note=best?'Best '+best.moves+' · Par '+l.par:eclipseDraft()?.length?'Resume design':'Build a machine'
 return '<button class="moonCard'+(best?' sealed':'')+'" id="eclipseEntry"><span class="corona"></span><span><small>Daily Eclipse · '+(best?'Sealed':'Bonus')+'</small><b>'+l.title+'</b></span><em>'+note+'</em>'+icon('next',18)+'</button>'
}
function eclipseBrief(result){
 const l=D.workshop(D.eclipseId(daily.day))
 const actions=[['Daily map',()=>dailyMap(result)]]
 if(daily.eclipse)actions.push(['Load best',()=>launchPlan(l.id,daily.eclipse.plan)])
 const resume=inEclipse()&&!world.won&&!world.lost
 actions.push([resume?'Resume':eclipseDraft()?.length?'Continue':'Build',resume?close:()=>launchPlan(l.id)])
 const chain=l.goals.map((g,i)=>'<div class="row"><b>'+pad(i+1)+'</b>'+icon(g.t,23)+'<span>'+g.label+'</span><b>'+g.max+' / s</b></div>').join('')
 show('Daily Eclipse · Bonus machine',l.title,
   '<p>'+l.theme+'. Draw straight pieces, then press <strong>Run</strong>. Meet the open altars’ targets in the same second to release the next source.</p>'+
   '<div class="panel chain">'+chain+'</div><p>Keep all three flowing together for <strong>3 seconds</strong>. Press Edit to rewind. The purple zones block building.</p>'+
   '<p class="dayRules">Par '+l.par+' · Free hints · Your stars and streak are safe.</p>',actions,false)
}
function eclipseResult(){
 const {won,level:l,moves}=world
 if(won&&(!daily.eclipse||moves<daily.eclipse.moves)){
   daily.eclipse={moves,plan:world.plan.slice()}
   store('.daily',daily)
   logDaily()
 }
 arp(won?[330,494,659,831,988,1318]:[392,330,294],.1)
 winTimer=setTimeout(()=>{
   const actions=[['Daily map',()=>dailyMap(true)],['Edit',editDesign]]
   if(won)actions.push(['Share result',shareDaily])
   show('Daily Eclipse · '+l.title,won?'Eclipse sealed':'Flow interrupted',
     (won?'<span class="corona trophy"></span><p>'+moves+' strokes · Par '+l.par+' · Best '+daily.eclipse.moves+'</p>':
       '<p>'+D.almanac.diagnosis(world)+'</p>')+
     D.almanac.flowReport(world)+'<p class="dayRules">'+(won?'Your best blueprint is saved for today.':l.tip+'. Edit to rewind.')+'</p>',actions,false)
 },won?770:330)
}
// Workshop designs survive a failed test, a trip to the Lab or a reload.
// Shared designs stay in a separate session, including after edits.
const workshopKey=id=>'.workshop.'+id
const bestDesign=id=>records.workshop?.[id]
function saveDesign(){
 if(inEclipse())store('.eclipse',{day:daily.day,plan:world.plan})
 else if(inPractice()&&!world.visitor)store(workshopKey(practice),world.plan)
}
function applyDesign(lines){
 if(!Array.isArray(lines))return false
 const empty=world.snapshot()
 for(const line of lines){
   if(!Array.isArray(line)||!D.buildPiece(world,line)){world.restore(empty);return false}
 }
 return true
}
const pendingChoice=()=>!lab&&!atHome()&&run.phase!=='play'
function workshopMap(result=false){
 const cards=D.plans.map(([title,theme,badge,par],i)=>{
   const id=i+30,best=bestDesign(id)
   const mark=best?icon(best.length<=par?'star':'check',15)+' Best '+best.length+' · Par '+par:
     load(workshopKey(id),[]).length?'Resume design':'Build · Par '+par
   return '<button class="choice" data-plan="'+id+'"><span class="reward">'+icon(badge,29)+'</span>'+title+'<small>'+theme+'</small><em>'+mark+'</em></button>'
 }).join('')
 const count=D.plans.filter((_,i)=>bestDesign(i+30)).length
 const actions=[]
 if(inPractice()){
   actions.push(['Return to run',toggleLab])
   if(bestDesign(practice))actions.push(['Load best',()=>launchPlan(practice,bestDesign(practice))])
   if(!result)actions.push(['Resume',close])
 }else actions.push(['Back',pendingChoice()?phase:close])
 const next=D.plans.findIndex((_,i)=>!bestDesign(30+i))
 if(!inPractice()&&next>=0)actions.push([next?'Build next':'Start Twin Falls',()=>launchPlan(next+30)])
 show('Workshop · '+count+' / 6 solved','Clockwork Caverns',
   '<p>Draw your machine while time stands still. Press <strong>Run</strong> and feed every altar for three seconds in a row. Press <strong>Edit</strong> to rewind and adjust.</p><div class="trialList machines">'+cards+'</div>'+
   '<p class="dayRules">Your designs save on this device. Match par to earn a gold star.</p>',actions,!result&&!pendingChoice(),true)
 for(const b of modal.querySelectorAll('[data-plan]'))b.onclick=()=>{
   if(inPractice()&&practice===+b.dataset.plan&&!world.won&&!world.lost&&!world.visitor)close()
   else launchPlan(+b.dataset.plan)
 }
}
function launchPlan(id,lines,visitor=false){
 playOutside(id)
 if(lines){
   start({blank:true})
   if(!applyDesign(lines)){notify('This blueprint could not be loaded.');start();return}
   world.visitor=visitor;hud();controls()
   if(!visitor)saveDesign()
 }
 arp([330,494,659],.07)
}
function workshopHud(){
 const l=world.level
 $('meter').hidden=false
 html('objLabel',icon('gear',15)+(world.visitor?'Guest blueprint':world.design?'Test in progress':'Build · '+world.moves+' / '+l.par))
 $('goal').textContent='Feed '+(world.goals.length===2?'both':'all 3')+' for 3 seconds'
 html('symbol',icon('hour',17))
 $('fill').style.backgroundColor='#81f6cb'
 $('coach').hidden=false
 $('coach').style.opacity=''
 $('coach').textContent=world.design?'Testing · Edit to rewind':l.tip
}
function clockReadout(){
 if(!world.time||world.time%60===0)html('gauges',world.goals.map((g,i)=>{
   if(inEclipse()&&i>world.stage)return '<span class="locked">'+icon('lock',14)+g.label+' <b>'+g.max+'</b></span>'
   const name=g.label+(world.goals[0].t===world.goals[1].t?(i?' R':' L'):'')
   return '<span class="'+(g.last>=g.max?'lit':'')+'">'+icon(g.t,18)+name+' <b>'+(g.last==null?'':g.last+'/')+g.max+'</b></span>'
 }).join(''))
 if(!world.design){
   const {missing}=D.connections(world)
   $('coach').textContent=world.moves&&missing.length?'No power path to '+missing.join(' + '):world.level.tip
 }
 if(!world.design&&!world.visitor)html('objLabel',icon('gear',15)+'Strokes '+world.moves+' · Par '+world.level.par)
 if(inEclipse()){
   if(world.design)html('objLabel',icon('gear',15)+'Altars open · '+Math.min(world.stage+1,3)+' / 3')
   $('goal').textContent=world.stage<2?'Feed '+world.goals.slice(0,world.stage+1).map(g=>g.label).join(' + '):'Feed all 3 for 3 seconds'
 }
 $('amount').textContent=world.beats+' / 3 s'
 $('fill').style.width=(world.beats/3*100)+'%'
 if(world.design){
   const left=Math.ceil((world.level.limit-world.time)/60)
   const needed=world.goals.filter((g,i)=>(!inEclipse()||i<=world.stage)&&!(g.last>=g.max))
   $('coach').textContent=left+'s left  ·  '+(world.time<60?'Watching the flow':!needed.length?'All flowing together':needed.map(g=>g.label+(world.goals[0].t===world.goals[1].t?(g===world.goals[0]?' left':' right'):'')).join(' + ')+' low')
 }
}
function testDesign(){
 if(world.design){editDesign();return}
 finish()
 if(!world.moves){notify('Draw your first piece in the cavern');return}
 save()
 if(inEclipse())world.testLog=[]
 world.design=world.snapshot();isPaused=false;elapsed=0
 cursor=null;hideTip();$('notice').classList.remove('on');hud();controls()
 arp([294,440,587],.05)
}
function editDesign(){
 close();clearTimeout(winTimer)
 world.restore(world.design);delete world.design;delete world.testLog
 isPaused=true;lastStage=0;cursor=null;hud();controls();tone(294)
}
function workshopResult(){
 if(inEclipse()){eclipseResult();return}
 const l=world.level,win=world.won,guest=world.visitor
 if(win&&!guest){
   records.workshop??={}
   const best=bestDesign(l.id)
   if(!best||world.moves<best.length)records.workshop[l.id]=world.plan
   if(!lab){
     run.earned=world.moves<=l.par?2:1
     run.shards=(run.shards||0)+run.earned
     run.collected=(run.collected||0)+run.earned
     run.phase='reward';save()
   }
   store('.records',records)
 }
 if(win)arp([330,494,659,784,988,1318],.09)
 else arp([392,330,294],.13)
 winTimer=setTimeout(()=>{
   const earned=win&&world.moves<=l.par
   const score=world.moves+' stroke'+(world.moves===1?'':'s')+' · Par '+l.par
   const rows=world.goals.map((g,i)=>{
     const side=world.goals[0].t===world.goals[1].t?(i?' right':' left'):''
     return '<div class="row">'+icon(g.t,24)+'<span>'+g.label+side+'</span><b>'+g.last+' / '+g.max+'</b>'+icon(g.last>=g.max?'check':'reset',17)+'</div>'
   }).join('')
   const actions=!lab&&win?[]:[['Edit',editDesign]]
   if(win&&world.moves<=200)actions.push(['Share replay',shareDesign])
   if(!lab){
     if(win)actions.push([run.depth===7?'Finish run':'Claim reward',reward])
     else actions.unshift(['Change route',()=>choosePath(true)])
   }else if(guest)actions.push(['My designs',()=>workshopMap(true)])
   else if(win&&practice<35)actions.push(['Next machine',()=>launchPlan(practice+1)])
   else actions.push(['Workshop',()=>workshopMap(true)])
   show(guest?'Guest blueprint · Progress unchanged':l.title,win?(earned?'Gold blueprint':'Machine online'):'Flow interrupted',
     (win?'<div class="bigIcon">'+icon(earned?'star':'gear',46)+'</div><p>'+score+' · '+(world.time/60)+'s'+(lab?'':' · +'+run.earned+' shard'+(earned?'s':''))+'</p>':
       '<p>Best streak '+world.bestBeats+' / 3 seconds. Check the last second below, then edit your design.</p>')+
     '<div class="panel">'+rows+'</div>'+(win?'':('<p>'+l.tip+'</p>')),actions,false)
 },win?770:330)
}
async function shareDesign(){
 const url='https://lukehart54.github.io/dustfall/#blueprint='+D.blueprint(world.level.id,world.plan)
 const button=modal.querySelector('.buttons button:nth-last-child(2)')
 try{await navigator.clipboard.writeText(url);button.textContent='Link copied'}
 catch{
   const el=document.createElement('textarea');el.value=url;el.readOnly=true;el.className='shareText'
   modal.querySelector('.shareText')?.remove();$('inside').append(el);el.select()
 }
}
function visitDesign(hash){
 const back=pendingChoice()?phase:close
 const data=D.readBlueprint(hash.slice(11))
 if(data){
   const l=D.workshop(data.id),check=new D.World(l,l.kit,{},137+data.id)
   if(data.plan.every(line=>D.buildPiece(check,line))){
     show('Workshop · Shared blueprint',l.title,'<div class="bigIcon">'+icon(l.badge,42)+'</div><p>Watch this '+data.plan.length+'-stroke machine, then experiment with it. Your own designs stay saved.</p>',
       [['Back',back],['Watch replay',()=>{launchPlan(data.id,data.plan,true);testDesign()}]],!pendingChoice())
     return
   }
 }
 show('Workshop','Unknown blueprint','<p>This replay link is incomplete or uses another version of Dustfall.</p>',[['Back',back],['Workshop',()=>workshopMap()]],!pendingChoice())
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
 if(inPractice()||inEclipse())saveDesign()
 if(inDaily()&&!world.won)store('.driftBoard',{day:daily.day,id:practice,revision:world.level.revision,s:pack(world),isPaused,tool,radius,armed,hinted:dailyHint})
 if(lab)return
 clearTimeout(saveTimer)
 store('',run)
 if(run.phase==='play')store('.board',{seed:run.seed,depth:run.depth,id:run.id,s:inShop()?{plan:world.plan}:pack(world),isPaused,tool,radius})
}
function queueSave(){clearTimeout(saveTimer);saveTimer=setTimeout(save,450)}
window.addEventListener('pagehide',save)
function audioVisibility(hidden){
 if(background===hidden)return
 background=hidden;mix()
 if(!hidden&&ac)audioStart()
}
window.addEventListener('pagehide',()=>audioVisibility(true))
window.addEventListener('pageshow',()=>audioVisibility(document.hidden))
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){finish();save()}
 audioVisibility(document.hidden)
})
function start(saved){
 touching=false;$('loupe').hidden=true
 clearTimeout(winTimer);clearTimeout(saveTimer);clearTimeout(timer);$('notice').classList.remove('on')
 hideTip();close();history=[];cursor=stroke=null
 clearPower();dailyHint=false
 const l=inShop()?D.workshop(lab?practice:run.id):inDaily()?D.dailyRoom(practice,daily.day):D.chamber(lab?practice:run.id,run.inventory)
 if(!lab&&!l.kit){l.charges=run.powers||{};l.contract=D.contract(l,run.inventory)}
 inventory=l.kit||(isFree()?D.shelves[shelf]:run.inventory)
 world=new D.World(l,isFree()?Object.values(D.shelves).flat():inventory,l.kit||lab?{}:run.bonuses,inShop()?137+l.id:inDaily()?daily.day*113+practice:lab?137+practice:run.seed+run.depth*181)
 const biome=inShop()?l.biome:inDaily()?D.dailyTier(practice):lab?(isFree()?0:Math.floor((practice-15)/2)):D.realm(run.depth)
 sceneSong=inEclipse()?4:inShop()?3:biome
 if(!atHome())musicScene(sceneSong)
 D.terrain(world,biome)
 if(!lab&&saved&&run.phase==='play'&&saved.seed===run.seed&&saved.depth===run.depth&&saved.id===run.id){
   if(inShop())applyDesign(saved.s.plan)
   else unpack(world,saved.s)
   // Keep old boards, including a partly filled Aether basin.
   world.goals.forEach((g,i)=>{if(g.reagent===MIST&&g.t===STEAM)Object.assign(g,l.goals[i],{n:Math.min(g.n,l.goals[i].max-1)})})
   isPaused=inShop()||saved.isPaused;tool=saved.tool;radius=saved.radius
 }else{
   if(inShop()){
     if(lab&&!saved?.blank)applyDesign(inEclipse()?eclipseDraft():load(workshopKey(practice),[]))
   }else for(let j=0;j<185;j++)world.step()
   isPaused=inShop();tool=inventory[0];radius=1
 }
 lastStage=world.stage
 $('game').classList.toggle('lab',isFree())
 $('game').classList.toggle('workshop',inShop())
 $('game').classList.toggle('drift',inDaily())
 $('game').classList.toggle('eclipse',inEclipse())
 $('game').classList.toggle('manyPowers',inDaily()&&Object.keys(l.charges).length>1)
 $('dailyHud').dataset.state=''
 if(!normalGuide)normalGuide=$('guide').innerHTML
 html('guide',inShop()?'<span>'+icon('mouse',15)+'Drag straight pieces</span><i></i><span><kbd>Space</kbd>Run or edit</span><i></i><span><kbd>Z</kbd>Undo</span><i></i><span><kbd>M</kbd>'+(inEclipse()?'Daily map':lab?'Designs':'Run map')+'</span>':normalGuide)
 $('erase').dataset.tip=inShop()?'Reclaim drawn parts [E]':isFree()?'Erase materials [E]':'Reclaim drawn stone [E]'
 $('objective').classList.toggle('tight',l.sources.some(s=>s.x<100&&s.y<=54))
 $('scene').className=['grove','vault','forge'][biome]
 $('title').textContent=l.title
 $('depth').textContent=inEclipse()?'Daily Eclipse':isFree()?Object.values(D.shelves).flat().length+' elements':inPractice()?'Workshop · '+pad(practice-29)+' / 06':inDaily()?'Daily Drift · '+(D.dailyRoute(daily.day).indexOf(practice)+1)+' / 3':lab?'Trial '+pad(practice-14)+' / 06':'Chamber '+pad(run.depth+1)+' / 08'
 $('lab').hidden=isFree()
 $('trials').hidden=inDaily()||inShop()
 $('daily').hidden=lab&&!inDaily()
 $('map').dataset.tip=inEclipse()?'Daily map [M]':inPractice()?'Workshop designs [M]':lab?('Return to '+hName()):'Run map [M]'
 html('map',inEclipse()?icon('sun',23)+'<span>Daily</span>':inPractice()?icon('gear',23)+'<span>Designs</span>':icon(lab?'next':'map',23)+'<span>'+(lab?'Return':'Map')+'</span>')
 $('hearts').hidden=lab
 html('hearts',Array.from({length:Math.max(3,run.hp)},(_,i)=>'<span class="'+(i>=run.hp?'empty':'')+'">'+icon('heart',22)+'</span>').join(''))
 $('hearts').setAttribute('aria-label',run.hp+' hearts')
 $('hearts').dataset.tip=run.hp+' hearts left. Avoid red thorns.'
 html('hint',isFree()?icon('flask',21)+'Mixes':icon('bulb',23)+'Hint')
 $('hint').dataset.tip=isFree()?'Watch a reaction [H]':'Chamber hint [H]'
 shelves();belt();hud();controls()
 if(inDaily()&&D.dailyTier(l.id)===0)setPower(l.power)
 ctx.imageSmoothingEnabled=false;D.draw(ctx,world,0,null)
 if(!lab){
   if(run.phase==='play'&&(world.lost||world.won))conclude()
   else if(run.phase!=='play')phase()
   save()
 }
}
function belt(){
 html('belt',Array.from({length:7},(_,i)=>{
   const t=inventory[i]
   if(!t&&inShop())return ''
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
 tool=t;clearPower();powerButtons()
 if(sound&&inShop()&&t&&!world.design&&matchMedia('(pointer:coarse)').matches)notify(info[t],3300)
 if(sound){tone(330+(inventory.indexOf(t)+1)*55,.16);queueSave()}
}
function hud(){
 sideTask()
 const g=world.goals[world.stage]||world.goals.at(-1)
 if(inShop())workshopHud()
 else if(isFree()){
   labInfo();$('meter').hidden=true
 }else{
   html('objLabel',icon('target',15)+'Objective'+(world.goals.length>1?' '+Math.min(world.stage+1,world.goals.length)+' / '+world.goals.length:''))
   $('goal').textContent=world.won?'Chamber complete':g.label
   $('meter').hidden=false;html('symbol',icon(g.t,17));$('fill').style.backgroundColor=colors[g.t]
 }
 update()
}
function update(){
 const g=world.goals[world.stage]||world.goals.at(-1)
 if(inShop())clockReadout()
 else if(g){
   $('amount').textContent=g.n+' / '+g.max
   $('fill').style.width=Math.floor(g.n/g.max*100)+'%'
 }
 for(const t of inventory){
   const k=$('stock'+t)
   if(k)k.textContent=isFree()?'∞':world.stock[t]
 }
 progress();$('undo').disabled=!history.length||!!world.design
 $('reset').disabled=!!world.design
}
function controls(){
 html('pause',icon(isPaused?'play':'pause',19))
 $('pause').setAttribute('aria-label',isPaused?'Resume':'Pause')
 $('pause').dataset.tip=(isPaused?'Resume':'Pause')+' [Space]'
 $('step').hidden=!isPaused;html('step',icon('next',19))
 $('status').hidden=!isPaused
 $('speed').textContent=speed+'×'
 if(inShop()){
   const label=world.design?'Edit':'Run'
   $('step').hidden=$('status').hidden=true
   html('pause',icon(world.design?'undo':'play',17)+label)
   $('pause').setAttribute('aria-label',label)
   $('pause').dataset.tip=(world.design?'Rewind and edit':'Run machine')+' [Space]'
 }
 $('game').classList.toggle('testing',!!world.design)
 const d=6+radius*3
 html('size','<i style="width:'+d+'px;height:'+d+'px"></i>'+(radius+1))
 $('smaller').disabled=radius===0;$('larger').disabled=radius===sizes.length-1
 musicLabels()
}
function resize(d){radius=Math.max(0,Math.min(sizes.length-1,radius+d));tone(380+radius*70,.09);controls();queueSave()}
function pause(){if(inShop()){testDesign();return}isPaused=!isPaused;controls();queueSave()}
function cycle(){speed=({1:2,2:4,4:.5,.5:1})[speed];controls()}
function undo(){
 if(!history.length||world.lost||world.won||world.design)return
 finish();world.restore(history.pop());lastStage=world.stage;clearPower();powerButtons();hud();tone(260);queueSave()
}
function reset(){
 if(world.won||world.lost||world.design)return
 if(lab||history.length||world.stage){
   const old=world.snapshot(),past=history,was=isPaused,t=tool,r=radius
   const guest=world.visitor,usedHint=dailyHint
   start({blank:true});world.visitor=guest;dailyHint=usedHint;history=past.slice(-19);history.push(old);isPaused=was;radius=r;select(t,false);if(inDaily()&&D.dailyTier(practice)===0)setPower(world.level.power);controls();update();queueSave()
 }else{start()}
 tone(240);notify(isFree()?'Lab cleared':'Chamber reset',1200)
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
     world.moves++;helpPower()
     if(!lab)run.strokes++
     stroke.changed=true;tone(172+35*inventory.indexOf(t),.09,0,.028,'triangle')
   }
   update()
 }
}
function magnify(){
 const lens=$('loupe')
 lens.hidden=!touching||!cursor||(!stroke&&!aim)
 if(lens.hidden)return
 const b=field.getBoundingClientRect(),x=b.x+(cursor.x+.5)*b.width/W,y=b.y+(cursor.y+.5)*b.height/H
 const size=Math.max(68,Math.min(102,innerWidth*.24)),left=x>innerWidth*.5?x-size-30:x+30
 lens.style.width=lens.style.height=size+'px'
 lens.style.left=Math.max(4,Math.min(left,innerWidth-size-4))+'px'
 lens.style.top=Math.max(7,Math.min(innerHeight-size-6,y-size-30))+'px'
 const g=lens.getContext('2d')
 g.imageSmoothingEnabled=false
 g.fillStyle='#0b1a33';g.fillRect(0,0,100,100)
 g.drawImage(field,cursor.x*2-24,cursor.y*2-24,50,50,0,0,100,100)
 g.fillStyle='#fffcee'
 for(const [u,v,w,h] of [[49,12,2,18],[49,70,2,18],[12,49,18,2],[70,49,18,2]])g.fillRect(u,v,w,h)
}
function finish(){
 aim=null;touching=false;$('loupe').hidden=true
 if(stroke){
   if(stroke.changed)queueSave()
   stroke=null
 }
}
field.onpointerdown=e=>{
 if(world.design){notify('Press Edit to change the machine',1300);return}
 if(aim||stroke||modal.open||world.won||world.lost||e.button===1)return
 if(inShop())$('notice').classList.remove('on')
 touching=e.pointerType==='touch'||e.pointerType==='pen'
 audioStart();field.setPointerCapture(e.pointerId);e.preventDefault();cursor=locationOf(e)
 if(armed){
   if(e.button===2){clearPower();powerButtons();return}
   aim={...cursor,id:e.pointerId};return
 }
 const t=e.button===2||e.ctrlKey?0:tool
 if(t&&world.stock[t]<=0){notify('No '+names[t].toLowerCase()+' left · Undo or reset');return}
 if(world.ward[cursor.x+cursor.y*W])notify('Warded · Only moving particles can enter')
 stroke={id:e.pointerId,t,pourAt:performance.now()+180,line:(t===STONE&&straight||e.shiftKey)&&!D.nodes.has(t),anchor:cursor,r:t?sizes[radius]:Math.max(3,sizes[radius]),before:world.snapshot(),changed:false}
 if(inShop()){stroke.line=true;stroke.size=radius}
 if(stroke.line)stroke.last=cursor
 else paintTo(cursor)
}
field.onpointermove=e=>{
 if(inShop())$('coach').style.opacity=locationOf(e).y>151&&!world.design?'.16':''
 const b=$('objective').getBoundingClientRect()
 $('objective').style.opacity=e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom?'.15':''
 cursor=locationOf(e);if(stroke?.id===e.pointerId&&!stroke.line)paintTo(cursor)}
field.onpointerup=e=>{
 if(aim?.id===e.pointerId){releasePower(locationOf(e));finish()}
 if(stroke?.id===e.pointerId){
 const pos=locationOf(e)
 if(inShop()){
   const {t,size,anchor,before}=stroke
   if(D.buildPiece(world,[t,size,anchor.x,anchor.y,pos.x,pos.y])){
     history.push(before);if(history.length>20)history.shift()
     if(!lab)run.strokes++
     stroke.changed=true;tone(298+inventory.indexOf(t)*54,.12);update()
   }else if(!world.ward[pos.x+W*pos.y])notify(t?'Place on open space':'Only your pieces can be erased',1200)
 }else if(stroke.line||!stroke.last||stroke.last.x!==pos.x||stroke.last.y!==pos.y)paintTo(pos)
 finish()
}if(e.pointerType==='touch')cursor=null}
field.onpointerleave=()=>{cursor=null;$('objective').style.opacity='';$('coach').style.opacity=''}
field.onlostpointercapture=field.onpointercancel=finish
field.oncontextmenu=e=>e.preventDefault()
field.addEventListener('wheel',e=>{e.preventDefault();resize(e.deltaY<0?1:-1)},{passive:false})
window.addEventListener('blur',finish)
function tick(){
 if(world.won||world.lost)return
 if(stroke&&stroke.t!==STONE&&stroke.t&&cursor&&!stroke.line&&performance.now()>=stroke.pourAt)paintTo(cursor)
 const g=world.goals[world.stage],n=g?.n,previouslyEarned=world.fulfilled
 world.step();discoveries()
 if(inShop()){
   if(world.time%60===0){
     if(inEclipse())world.testLog.push(world.goals.map(g=>g.last??null))
     if(inEclipse()&&world.stage!==lastStage&&!world.won){
       lastStage=world.stage
       arp([330,494,659],.06)
     }
     clockReadout()
     if(world.beats)tone([0,392,523,659][world.beats],.33)
     if(world.won||world.lost)conclude()
   }
   return
 }
 if(!previouslyEarned&&world.fulfilled){
   sideTask();arp([784,988,1318],.08);queueSave()
 }
 if(world.won||world.lost){conclude();return}
 if(world.stage!==lastStage){
   lastStage=world.stage;arp([523,659,784]);hud();queueSave()
   notify('Next · '+world.goals[world.stage].label)
 }else if(g&&g.n!==n){
   const fourth=Math.floor(g.n*4/g.max)
   if(fourth>Math.floor(n*4/g.max))tone([330,392,494,587][fourth]||659,.25,0,.016)
   update()
 }
}
let previous=0,elapsed=0
function frame(now){
 const dt=Math.max(0,Math.min(now-previous,90));previous=now
 if(atHome()&&!document.hidden){
   D.sanctuary.render(now,prefs.motion)
 }else if(!modal.open&&!document.hidden){
   if(!isPaused&&!aim&&!stroke?.line){
     elapsed+=dt*speed
     while(elapsed>=1000/60){tick();elapsed-=1000/60}
   }
   if(prefs.motion)moveTime+=dt*.001
   D.draw(ctx,world,moveTime,cursor&&!world.design&&(!armed||!aim&&armed!=='sun')?{...cursor,anchor:stroke?.line&&!D.nodes.has(stroke.t)?stroke.anchor:null,r:stroke?.r??sizes[radius],type:stroke?.t??tool}:null,previewPower(),intro())
   magnify()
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
// Browsers can suppress the first synthetic click after a fast canvas drag.
// Resolve taps on game controls at touch release and cancel the compatibility
// click. Sliding a finger away from the pressed button still cancels the tap.
let tapStart
document.addEventListener('touchstart',e=>{
 tapStart=e.touches.length===1&&e.target.closest('button')?e.touches[0]:null
},{passive:true})
document.addEventListener('touchend',e=>{
 audioStart()
 const start=tapStart,button=e.target.closest('button')
 tapStart=null
 if(!button||!start||!e.cancelable||e.changedTouches.length!==1||e.touches.length)return
 const {clientX,clientY}=e.changedTouches[0]
 e.preventDefault()
 if(Math.hypot(clientX-start.clientX,clientY-start.clientY)<=12&&button.contains(document.elementFromPoint(clientX,clientY)))button.click()
},{passive:false})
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
 finish();hud();world.cleared=moveTime;clearPower();helpPower()
 if(inShop()){workshopResult();return}
 if(inDaily()){dailyWin();return}
 if(world.won&&world.level.kit){
   if(!records.trials.includes(world.level.id))records.trials.push(world.level.id)
   store('.records',records)
   if(lab){
     arp([392,523,659,784,1046])
     winTimer=setTimeout(()=>show('Master trial cleared',world.level.title,
       '<div class="bigIcon">'+icon('crystal',46)+'</div><p>'+records.trials.length+' of 6 trials cleared. Your run is saved.</p>',
       [['Return to run',toggleLab],['All trials',()=>masterTrials(true)],practice<20?['Next trial',()=>playOutside(practice+1)]:['Replay',()=>start()]],false),700)
     return
   }
 }
 if(world.lost){
   run.hp--;run.phase='lost';arp([330,247,196,130])
 }else{
   if(D.expedition(run.seed).byId.get(run.id)?.spring&&run.hp<5){
     run.hp++;run.springHeal=true
   }
   run.earned=Number(!!(world.level.kit||world.fulfilled))
   if(run.earned){
     run.shards=(run.shards||0)+1
     run.collected=(run.collected||0)+1
   }
   run.phase='reward'
   arp([392,523,659,784,1046])
 }
 save();winTimer=setTimeout(phase,800)
}
function phase(){
 if(run.phase==='reward')reward()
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
 const rolls=run.rolls||0
 const hand=rolls?D.shuffle(rares.filter(t=>!run.inventory.includes(t)&&!run.lastHand?.includes(t)),D.rng(run.seed^level^rolls*27941)).slice(0,3):D.draft(run.seed,run.depth,run.inventory)
 const choices=element?hand.map(t=>({t,name:names[t],desc:info[t]})):
 D.shuffle(relics.filter(r=>r.t!=='heart'||run.hp<5),D.rng((run.seed*7321)^level^rolls*2343)).sort((a,b)=>Number(run.lastHand?.includes(a.name)||0)-Number(run.lastHand?.includes(b.name)||0)).slice(0,3)
   .map((relic,i)=>({...relic,power:sigils[(run.seed+i+level+rolls)%3]}))
 const body='<p>'+(element?'Add one element to your belt for the rest of this run.':'Each relic grants a power. Charges refill in regular rooms. Taking the same power adds a charge.')+'</p><div class="choices">'+choices.map(({name,t,desc,power},i)=>power?
   '<button id="choice'+i+'" class="choice powerReward" style="--tone:'+D.powers[power].color+'"><span class="crest">'+icon(power,33)+'</span>'+D.powers[power].name+'<small>'+D.powers[power].desc+'</small><span class="boon">'+icon(t==='shield'?'crystal':t,21)+name+'</span><small>'+desc+'</small></button>':
   '<button id="choice'+i+'" class="choice">'+icon(t==='shield'?'crystal':t,41)+name+'<small>'+desc+'</small></button>').join('')+'</div>'
 const bank=run.shards||0
 const wallet='<div class="wallet">'+icon('star',17)+'<span>'+bank+' shard'+(bank===1?'':'s')+(run.earned?' · +'+Number(run.earned)+' earned':'')+'</span>'+
   '<button class="action" id="redraw" '+(bank?'':'disabled')+'>Reroll · 1</button>'+
   '<button class="action" id="heal" '+(bank<2||run.hp>=5?'disabled':'')+'>Heart · 2</button></div>'
 const scout='<button class="scout" id="scout">'+icon('map',20)+'Scout routes'+icon('next',15)+'</button>'
 show('Chamber '+pad(level)+' cleared'+(run.springHeal?' · +1 heart':''),element?'Choose an element':'Choose a relic',body+(level>1?wallet:'')+scout,[],false,true)
 $('scout').onclick=()=>expedition('scout')
 if(level>1){
   $('redraw').onclick=()=>{
     run.shards--;run.rolls=rolls+1;run.lastHand=element?hand:choices.map(r=>r.name)
     save();tone(659);reward()
   }
   $('heal').onclick=()=>{
     run.shards-=2;run.hp++;save();arp([523,784]);reward()
   }
 }
 choices.forEach(({t,amount,name,power},i)=>$('choice'+i).onclick=()=>{
   if(element){
     run.inventory.push(t);records.seen=[...new Set([...records.seen,t])];store('.records',records)
   }else{
     if(t==='heart')run.hp++
     else run.bonuses[t]=(run.bonuses[t]||0)+amount
     run.relics.push(name)
     run.powers??={}
     run.powers[power]=(run.powers[power]||0)+1
   }
   delete run.rolls;delete run.lastHand;delete run.earned;delete run.springHeal
   arp([440,660,880]);run.phase='route';save();choosePath()
 })
}
function startCampaign(){
 leaveHome();musicScene(sceneSong)
 if(run.phase!=='play'){phase();return}
 if(!run.depth&&!run.strokes&&!world.moves)expedition('begin')
 arp([330,494,659])
}
function expedition(mode){
 const changing=mode==='change',travel=mode==='travel'
 const from=changing?run.path[run.depth-1]:run.id
 const enter=id=>{
   // The preview can inspect the entire graph. Only the next edges are playable.
   if((!travel&&!changing)||!D.expedition(run.seed).byId.get(from).next.includes(id)||id===run.id)return
   if(travel)run.depth++
   run.id=id;run.phase='play';run.path[run.depth]=id;speed=1
   start();arp([294,440])
 }
 const back=mode==='scout'?reward:mode==='history'?()=>ending(run.phase==='end'):changing&&world.lost?editDesign:close
 const extra=mode==='begin'||travel?homeMenu:mode==='browse'&&inShop()?()=>choosePath(true):null
 const view=D.atlas(run,mode,enter,back,extra,prefs.motion)
 const title=travel?'Choose your path':changing?'Change route':mode==='scout'?'Scout the descent':'The descent'
 show('Run #'+run.seed,title,view.body,[],mode==='browse',true)
 view.bind()
}
function choosePath(replace=false){expedition(replace?'change':'travel')}
function ending(won){
 show('Run #'+run.seed,won?'Dawn returns':'The grove falls silent','<div class="bigIcon">'+icon(won?16:'hour',46)+'</div><p>'+(won?'The sun stirs. Far above the forge, the first spring runs clear again.':'The last heart has fallen to the thorns. Another path awaits.')+'</p><div class="panel">'+(won?8:run.depth)+' chambers · '+run.strokes+' strokes · '+run.hints+' hints · '+(run.collected||0)+' shards</div>',[['View map',()=>expedition('history')],['Replay seed',()=>newRun(run.seed)],['New run',()=>newRun()]],false)
}
function newRun(s){lab=false;backup=null;cachedLab=cachedTrial=null;run=fresh(s);speed=1;start();expedition('begin')}
function hint(i=0){
 if(isFree()){codex(2);return}
 const hints=world.level.hints[inEclipse()?0:world.stage]
 if(!hints)return
 if(inDaily()){dailyHint=true;progress();save()}
 if(!lab){run.hints++;save()}
 show('Hint '+(i+1)+' / 2',world.level.title,'<div class="bigIcon">'+icon('bulb',38)+'</div><p>'+hints[i]+'</p>',i?[['Try it',close]]:[['Another hint',()=>hint(1)],['Try it',close]])
}
function map(){
 if(inEclipse()){dailyMap();return}
 if(inPractice()){workshopMap();return}
 if(lab){toggleLab();return}
 expedition('browse')
}
function codex(tab=0){
 const text=(title,content,t)=>'<div class="row">'+(t?icon(t,27):'')+'<span><h3>'+title+'</h3><p>'+content+'</p></span></div>'
 let body='<div class="tabs">'+['How to play','Elements','Reactions','Mechanisms'].map((x,i)=>'<button id="tab'+i+'" class="'+(i===tab?'selected':'')+'">'+x+'</button>').join('')+'</div><div class="fieldbook">'
 if(tab===0){
   if(inShop())body+=text('Run and revise','Each stroke builds a straight piece. Select Run or press Space to test for up to '+world.level.limit/60+' seconds. Edit rewinds the flow. The eraser refunds every piece you draw.','gear')+text('Three seconds together','The number below each altar is its target per second. During a test, the bar counts this second’s grains. The numbers show the previous second’s delivery and target. Keep all altars green for three seconds in a row.',WATER)+text(inEclipse()?'Daily Eclipse':'Blueprints',inEclipse()?'Feed each altar to release the next source. Keep all your earlier altars running. Today’s best design is saved on the daily map.':lab?'Match par to earn a star. Your best design is available from Designs. Guest blueprints never replace your own.':'Solve for a shard or match par for two. You can change routes from the run map. Your best solution also unlocks in the Workshop.','star')
   else body+=text('Follow the golden arrow','Feed the active altar with the element shown in the objective. The bar counts individual particles. Each completed offering opens the next gate.',16)+
   text('Draw in the cavern','Choose an element and drag. Stone stays in the air. Powders fall, liquids run and gases rise. Blue springs flow endlessly. A fine brush stretches supplies. Hold Shift when you start a stroke to preview a straight line. You can also turn this on in settings.',STONE)+
   text('Experiment freely','Space pauses the flow while you draw. Press period for one tick. Use Z to rewind, R to reset and E or right-click to reclaim stone. These actions are free.','hour')+
   text('Descend eight chambers','Draft three new elements and collect relics. From chamber 3, try a master trial for a special kit. You get your belt back afterward. Lose all your hearts and the run ends.','heart')+
   text('Earn shards','Optional tasks use your drafted elements. Clear a room after doing its task, or beat a master trial during your run. Spend shards between rooms for a fresh selection or an extra heart.','star')+
   text('Keyboard shortcuts','1–7 select elements. Scroll or use + and − for size. Tab cycles speed. Q selects a power. Aim it in the cavern or press Esc to cancel. H opens hints, M the map, C this guide and Esc settings. L opens the lab and T the trials.','book')
 }else if(tab===1){
   body+='<p>Numbers on the belt show grains remaining. Supplies refill in each new chamber.</p>'
   for(const [name,shelf] of Object.entries({...D.shelves,Products:[STEAM,D.GLASS,D.BRINE,D.SKY,D.DUST,D.WET,D.AMBER,D.PHOENIX,D.SKYSEED,D.CRYSTAL]})){
     body+='<h3 class="group">'+name+'</h3>'
     for(const t of shelf)body+=text(names[t]+(rares.includes(t)&&!run.inventory.includes(t)?' · Rare':''),info[t],t)
   }
 }else if(tab===2){
   body+='<p>'+records.finds.length+' / '+D.recipes.length+' discoveries · Watch a mix in the Lab, then change it. Undo restores the last Lab board. Your run stays safe.</p>'
   const results={[D.COPPER]:'Charged wire',[D.PRISM]:'Split light',[D.IRON]:'Floating iron',[D.SPARK]:'Storm',[D.ECHO]:'More sand',[D.BOILER]:'Hot surface',[D.PLATE]:'Power',[D.LIFT]:'Updraft',[D.SLUICE]:'Open gate'}
   for(const [t,a,b,name] of [...D.recipes].sort((u,v)=>Number(!!D.infusions[v[0]])-Number(!!D.infusions[u[0]]))){
     const found=records.finds.includes(t)
     body+='<div class="row reaction"><div>'+icon(a,24)+' + '+icon(b,24)+'</div><span><h3>'+name+'</h3><p>'+(D.powers[a]?.name||names[a])+' + '+names[b]+' → '+(D.infusions[t]?.result||results[t]||names[t])+'</p></span>'+(found?icon('check',17):'')+'<button class="action" data-mix="'+t+'">Watch</button></div>'
   }
 }else{
   body+=text('Violet wards','The dashed border blocks your brush. Flow, fire and falling grains can pass through.','lock')+
    text('Thorns','Avoid spilling water on red thorns. If their bar fills, you lose a heart and restart the chamber. Reset before they fill to save the heart.','heart')+
    text('Portals','A cyan ring transports falling material to its pink twin. Keep the outlet clear.','crystal')+
    text('Vents and rime','Orange vents turn water into rising steam. Blue rime ceilings condense steam back into rain.',STEAM)+
    sigils.map(k=>text(D.powers[k].name,D.powers[k].desc,k)).join('')+
    text('Gates',info[12]+' A padlock also marks inactive altars and springs.','lock')
 }
 body+='</div>'
 show('Field guide','Codex',body,[[lab?('Return to '+hName()):'Open free play',toggleLab],['Done',close]],true)
 for(const button of modal.querySelectorAll('[data-mix]'))button.onclick=()=>demo(Number(button.dataset.mix)||button.dataset.mix)
 for(let j=0;j<4;j++)$('tab'+j).onclick=()=>codex(j)
}
const shelfNames=Object.keys(D.shelves)
const isFree=()=>lab&&practice===14
let practice=14,shelf='Basics',cachedLab=null,cachedTrial=null
records.finds??=[]
records.trials??=[]
// Older saves can be between a cleared chamber and its reward.
if(run.phase==='seal'){run.phase='reward';delete run.pulses}
function shelves(){
 $('shelves').hidden=!isFree()
 if(!isFree())return
 html('shelves',shelfNames.map(name=>'<button data-shelf="'+name+'" aria-pressed="'+(name===shelf)+'">'+icon(D.shelves[name][0],17)+name+'</button>').join(''))
 for(const b of $('shelves').children)b.onclick=()=>{
   finish();shelf=b.dataset.shelf;inventory=D.shelves[shelf];tool=inventory[0]
   shelves();belt();hud();tone(554,.1)
 }
}
function labInfo(){
 if(!isFree())return
 if(armed){
   const p=D.powers[armed]
   html('objLabel',icon(armed,17)+p.name+' · Power')
   $('goal').textContent=p.desc;return
 }
 html('objLabel',icon(tool||'eraser',17)+(names[tool]&&tool?names[tool]:'Eraser')+' · Lab')
 $('goal').textContent=tool?info[tool]:'Drag to erase materials and machines. Reset clears the board.'
}
function discoveries(){
 if(!world.found.size)return
 const news=D.recipes.filter(([t])=>world.found.has(t)&&!records.finds.includes(t))
 world.found.clear()
 if(!news.length)return
 records.finds.push(...news.map(([t])=>t))
 store('.records',records)
 if(isFree()||world.level.kit&&!inShop()){
   arp([740,988,1245],.065)
   notify('Discovered · '+news.map(r=>r[3]).join(' + '),1850)
 }
}
function demo(t){
 const [,a,b,name]=D.recipes.find(row=>row[0]===t)
 if(!isFree())playOutside(14)
 else close()
 history.push(world.snapshot());if(history.length>20)history.shift()
 world=new D.World(D.chamber(14),Object.values(D.shelves).flat(),{},run.seed)
 D.experiment(world,t)
 const next=D.infusions[t]?b:a
 shelf=shelfNames.find(k=>D.shelves[k].includes(next))
 inventory=D.shelves[shelf];tool=next;isPaused=false;speed=1
 shelves();belt();hud();controls()
 if(D.infusions[t])$('goal').textContent=D.infusions[t].desc
 notify(name+' · '+(D.powers[a]?.name||names[a])+' + '+names[b],2000)
}
function masterTrials(completed=false){
 const body='<p>Six challenges with their own tools. Your run stays safe.'+(lab&&!isFree()&&!completed?' Choosing a room restarts practice.':'')+'</p><div class="trialList">'+D.trials.map((id,i)=>{
   const l=D.chamber(id)
   return '<button class="choice" id="trial'+id+'"><span class="reward">'+l.goals.map(g=>icon(g.t,23)).join('')+'</span>'+l.title+'<small>'+D.themes[i]+'</small><em>'+(records.trials.includes(id)?'Cleared':pad(i+1)+' · '+(i<2?'Tricky':i<4?'Hard':'Expert'))+'</em></button>'
 }).join('')+'</div>'
 show('Practice · '+records.trials.length+' / 6 cleared','Master trials',body,[[lab?('Return to '+hName()):'Back to run',lab?toggleLab:close]],!completed,true)
 D.trials.forEach(id=>$('trial'+id).onclick=()=>playOutside(id))
}
function playOutside(id){
 leaveHome();finish()
 if(inDaily()||inShop())save()
 if(!lab){
   save();backup={world,history,isPaused,tool,radius,speed}
 }else if(isFree()){
   cachedLab={world,history,isPaused,tool,radius,speed,shelf}
 }else if(id===14){
   cachedTrial={world,history,isPaused,tool,radius,speed,practice,dailyHint}
 }
 if(id!==14)cachedTrial=null
 lab=true;practice=id;speed=1
 if(isFree()&&cachedLab){
   const saved=cachedLab;cachedLab=null;shelf=saved.shelf
   start()
   world=saved.world;history=saved.history;isPaused=saved.isPaused;radius=saved.radius;speed=saved.speed
   select(saved.tool,false);hud();controls()
 }else start()
}
function toggleLab(){
 if(!lab){playOutside(14);return}
 if(isFree()&&cachedTrial){
   cachedLab={world,history,isPaused,tool,radius,speed,shelf}
   const s=cachedTrial;cachedTrial=null;practice=s.practice;start();dailyHint=s.dailyHint
   world=s.world;history=s.history;isPaused=s.isPaused;radius=s.radius;speed=s.speed
   select(s.tool,false);hud();controls();return
 }
 if(inDaily()||inShop())save()
 lab=false;speed=backup.speed;cachedLab=null
 const s={seed:run.seed,depth:run.depth,id:run.id,s:backup.world.level.machine?{plan:backup.world.plan}:pack(backup.world),isPaused:backup.isPaused,tool:backup.tool,radius:backup.radius}
 start(s);history=backup.history;backup=null;update()
}
function settings(){
 const row=(label,id,value)=>'<div class="row"><span>'+label+'</span><button class="action" id="'+id+'">'+value+'</button></div>'
 show('Dustfall','Settings',row(icon('music',19)+' Music box','musicBox',prefs.music+'%')+
   row('Sound effects','sound',prefs.sound&&prefs.effects?'On':'Off')+
   row('Ambient motion','motion',prefs.motion?'On':'Off')+row('Straight stone lines','lineMode',straight?'On':'Off')+
   row('Fullscreen','screen',document.fullscreenElement?'Exit':'Enter')+
   row('Main menu','goHome','Home')+
   row('Free play · unlimited supplies','sandbox',lab?('Return to '+hName()):'Open lab')+
   '<div class="panel"><p>Best depth '+records.best+' / 8 · '+records.won+' victories · '+records.perfect+' without hints</p><p>Elements drafted '+records.seen.length+' / '+rares.length+' · Reactions '+records.finds.length+' / '+D.recipes.length+'</p></div>',
   [['New run',restart],['Resume',close]])
 $('musicBox').onclick=()=>musicBox(settings)
 $('sound').onclick=()=>{prefs.effects=!(prefs.sound&&prefs.effects);prefs.sound=true;audioStart();mix();tone(588);store('.prefs',prefs);settings()}
 musicLabels()
 $('lineMode').onclick=()=>{straight=!straight;settings()}
 $('motion').onclick=()=>{prefs.motion=!prefs.motion;store('.prefs',prefs);settings()}
 $('sandbox').onclick=toggleLab
 $('goHome').onclick=homeMenu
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
 prefs.sound=!prefs.sound
 if(prefs.sound&&!prefs.music&&!prefs.effects)prefs.effects=true
 audioStart();mix();tone(588);store('.prefs',prefs)
}
function allow(fn){return ()=>{if(!modal.open&&!world.won&&!world.lost&&!atHome())fn()}}
html('daily',icon('sun',23)+'<span>Daily</span>')
html('lab',icon('flask',23)+'<span>Lab</span>')
html('trials',icon('trial',22)+'<span>Trials</span>')
const actions={brand:homeMenu,daily:()=>dailyMap(),lab:()=>isFree()?toggleLab():playOutside(14),trials:()=>masterTrials(),pause,speed:cycle,step:()=>{if(inShop())return;isPaused=true;controls();tick();queueSave()},undo,reset,map,settings,audio:toggleSound,codex,erase:()=>select(tool?0:inShop()?inventory[0]:STONE),hint,larger:()=>resize(1),smaller:()=>resize(-1),size:()=>resize(radius===sizes.length-1?-radius:1)}
for(const [id,f] of Object.entries(actions))$(id).onclick=allow(f)
for(const [id,sprite,size] of [['undo','undo',21],['reset','reset',19],['smaller','minus',13],['larger','plus',13],['settings','settings',22]])html(id,icon(sprite,size))
html('erase',icon('eraser',18)+'Eraser')
html('codex',icon('book',22)+'Codex')
html('brand',icon('hour',42)+icon('logo',33))
html('guide','<span>'+icon('mouse',15)+'Drag to draw</span><i></i><span>'+icon('mouse',15).replace('aria-hidden','style="transform:scaleX(-1)" aria-hidden')+'Right-click to erase</span><i></i><span><kbd>Shift</kbd>Straight line</span><i></i><span><kbd>Space</kbd>Pause</span>')
actions.power=()=>{
 const a=sigils.filter(k=>world.charges[k])
 if(a.length)setPower(a[(a.indexOf(armed)+1)%a.length])
 else notify('Choose a relic after chamber 2 or try a power in the Lab.')
}
const shortcuts={q:'power',d:'daily',l:'lab',t:'trials',' ':'pause',tab:'speed','.':'step',z:'undo',r:'reset',m:'map',escape:'settings',c:'codex',e:'erase',h:'hint','+':'larger','=':'larger','-':'smaller','[':'smaller',']':'larger'}
document.addEventListener('keydown',e=>{
 if(!e.metaKey&&!e.altKey&&!e.ctrlKey)audioStart()
 if(atHome()){
   if(e.key==='Enter'&&!modal.open&&document.activeElement===document.body)$('playRun').click()
   return
 }
 if(modal.open||world.won||world.lost||e.metaKey||e.altKey)return
 const k=e.key.toLowerCase()
 if(k==='escape'&&armed){clearPower();powerButtons();return}
 if(e.ctrlKey&&k!=='z')return
 if(shortcuts[k]){
   e.preventDefault()
   if(!e.repeat||k==='.')actions[shortcuts[k]]()
 }else if(+k>=1&&inventory[+k-1])select(inventory[+k-1])
})
homeInit();start(load('.board',null))
function openSection(){
 const puzzleLink=location.hash==='#daily'||location.hash==='#workshop'||location.hash.startsWith('#blueprint=')
 if((modal.open||world.won||world.lost)&&!(pendingChoice()&&puzzleLink))return
 if(puzzleLink)clearTimeout(winTimer)
 if(location.hash==='#home')return homeMenu()
 if(location.hash&&location.hash!=='#music')leaveHome()
 if(location.hash==='#music')homeMenu()
 if(location.hash==='#map'&&!lab){musicScene(sceneSong);expedition(!run.depth&&!world.moves?'begin':'browse')}
 if(location.hash==='#music')musicBox()
 if(location.hash==='#workshop')workshopMap()
 if(location.hash.startsWith('#blueprint='))visitDesign(location.hash)
 if(location.hash==='#daily')dailyMap()
 if(location.hash==='#trials')masterTrials()
 if(location.hash==='#lab'&&!isFree())playOutside(14)
 if(location.hash==='#mixes')codex(2)
}
window.addEventListener('hashchange',openSection)
if(!location.hash&&!modal.open&&!world.won&&!world.lost&&performance.getEntriesByType('navigation')[0]?.type!=='reload')homeMenu()
else openSection()
requestAnimationFrame(frame)
})(globalThis.Dust)
