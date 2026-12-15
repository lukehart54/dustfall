/* The Wanderer. One grid cell is one unit of travel. The two games share
   Dustfall's World and renderer, but never a save, inventory or clock. */
(function(D){
'use strict'
const {ROCK,ICE,WATER,STONE,W,AIR}=D
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const near=(x,y,u,v,r)=>Math.hypot(x-u,y-v)<=r
const tools={
 walk:['Walk','mage','Tap a place to walk there. You stop at unsafe edges.'],
 stone:['Stone',STONE,'Drag between ledges to draw a stone path.'],
 ember:['Ember',D.FIRE,'Tap ice to thaw it. Heat also melts nearby frozen water.'],
 frost:['Frost',D.FROST,'Tap a lake. Frost travels through connected water.'],
 spore:['Spore',D.SPORE,'Tap the damp roots to plant a seed.'],
 turn:['Turn',D.MIRROR,'Tap a mirror to rotate it.'],
 boots:['Iron boots',D.IRON,'Sink to the floor or float to the surface.'],
 anchor:['Anchor','gear','Leave the anchor at your feet or recall it.']
}
const chapters=[
 {
  title:'The First Crossing',biome:0,bg:'../assets/grove.png',track:0,
  start:[34,112],exit:[357,118],wisp:[130,59],par:2,kit:{stone:3},reach:114,
  blocks:[[0,112,87,68],[86,140,10,40],[164,90,66,15],[171,105,52,8],[182,113,28,6],[309,118,91,62],[300,147,10,33]],
  paths:[[0,112,86,112],[164,90,229,90],[309,118,399,118]],
  hints:['A stone stroke becomes solid under your boots. Draw one span at a time, then tap the arch.',
    'Follow the gold stitches from the left cliff to the island, then to the right bank. Select Walk to cross.',
    'For the optional blue wisp, make a peak under it with two short strokes on the left. You can earn the par star on another visit.'],
  memory:'Your lantern flickered as the two cliffs met again. Across the gorge, winter had forgotten how to end.'
 },
 {
  title:'The Frozen Hollow',biome:1,bg:'art/hollow.png',track:1,
  start:[25,110],exit:[371,110],wisp:[198,99],par:4,kit:{ember:3,frost:1},
  blocks:[[0,110,78,70],[166,110,64,29],[319,110,81,70],[78,154,241,26]],
  paths:[[0,110,77,110],[166,110,229,110],[319,110,399,110]],
  hints:['Ember melts ice. Frost makes water walkable. A single frost travels as far as the water connects.',
    'Look under the middle island. The plug separates the lakes. Frost has limited reach, and heat can undo a bridge.',
    'Thaw both pillars and the plug. Cast Frost inside the underwater tunnel, directly below the blue wisp, to reach both shores at once.'],
  memory:'The lakes rang like little bells under your boots. Far below the ice, a root stirred.'
 },
 {
  title:'The Sleeping Giant',biome:0,bg:'art/giant.png',track:2,
  start:[25,140],exit:[360,56],wisp:[106,45],par:4,reach:145,kit:{stone:2,spore:1,turn:Infinity},
  blocks:[[0,140,241,40],[309,56,91,124],[300,102,10,78]],
  paths:[[0,140,240,140],[309,56,399,56]],
  hints:['Guide the spring to the old stump with a downhill stone channel. Watch for the roots to glow blue.',
    'Plant a spore on the wet stump and turn the brass mirror to give it sunlight. Tap the crown to climb.',
    'Draw from just left of the stream down toward the roots. Save one Stone to join the rightmost branch to the arch.'],
  memory:'You were halfway up the trunk when the giant yawned. A thousand leaves unfolded at once.'
 },
 {
  title:'The Sunken Ruins',biome:1,bg:'art/ruins.png',track:3,
  start:[31,91],exit:[364,48],wisp:[87,37],par:5,kit:{boots:Infinity,anchor:Infinity},
  blocks:[[0,91,73,89],[327,48,73,132],[73,156,254,24],[109,64,52,57],[241,64,39,57]],
  paths:[],
  hints:['Walk into the pool. Iron boots let you walk beneath the pillars. The gold plate on the bottom raises the tide.',
    'Leave your anchor on the gold plate. That keeps the water high while you explore. Surface in open water between the pillars.',
    'Sink, walk to the plate, drop the anchor. Float up on the left for the wisp or in the middle for the high bell. Dive under the right pillar to the low bell, then float to the arch.'],
  memory:'Both bells answered. Under the waves the stone owl opened its eyes, and a stairway of stars appeared.'
 },
 {
  title:'The Observatory',biome:1,bg:'art/stars.png',track:4,
  start:[26,151],exit:[371,151],wisp:[201,139],par:6,kit:{turn:Infinity},
  blocks:[[0,151,92,29],[161,151,78,12],[171,163,58,7],[308,151,92,29]],
  paths:[[0,151,91,151],[161,151,238,151],[308,151,399,151]],
  hints:['Turning a mirror turns its two neighbors in number order. Turning 1 also turns 8 and 2. Hold a mirror to see the linked set.',
    'The rose ray goes up, left, then down. The blue goes up and right. Walk to the middle to power the gold ray. It must go right, up, then right again.',
    'From reset, turn 1, 2, 8 and 7. Walk to the center. Turn 5 and 6, then walk to the arch.'],
  memory:'At last the sky remembered every missing star. The smallest one chose to stay in your lantern.'
 }
]
const mirrors=[[51,28],[128,28],[272,28],[335,73],[335,112],[200,112],[272,73],[128,73]]
const linked=i=>[(i+7)%8,i,(i+1)%8]
const stars=[[51,73],[350,28],[381,73]]
const rays=['#ff728e','#58e3ff','#ffce57']
const plugs=[[54,67,18,43],[185,139,24,15],[325,67,17,43]]
const onPlate=x=>Math.abs(x-136)<=15
const deep=x=>x>=73&&x<327
const pier=x=>x>=104&&x<=165||x>=236&&x<=284
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function optics(s){
 const lit=[false,false,false],beams=[]
 const start=[[200,73,-1,0],[200,73,1,0],[200,73,0,1]]
 for(let color=0;color<(s.sun?3:2);color++){
   let [x,y,dx,dy]=start[color]
   const seen=new Set()
   for(;;){
     const key=[x,y,dx,dy].join()
     if(seen.has(key))break
     seen.add(key)
     let u=x,v=y,i=-1,j=-1
     do{
       u+=dx;v+=dy
       i=mirrors.findIndex(([a,b])=>a===u&&b===v)
       j=stars.findIndex(([a,b])=>a===u&&b===v)
     }while(i<0&&j<0&&u>0&&u<399&&v>0&&v<148&&!(u===200&&v===73))
     beams.push([x,y,u,v,rays[color]])
     if(j===color)lit[j]=true
     if(i<0)break
     const sign=s.facets[i]?1:-1
     ;[dx,dy]=[sign*dy,sign*dx]
     x=u;y=v
   }
 }
 return {lit,beams}
}
class Journey{
 constructor(id,emit=()=>{}){
   this.id=id;this.l=chapters[id];this.emit=emit;this.history=[]
   const l=this.l
   this.s={x:l.start[0],y:l.start[1],face:1,dest:null,walk:0,lines:[],used:{},casts:0,won:false,wisp:false,
     thawed:[false,false,false],frozen:false,freezeTime:0,wet:false,planted:false,light:false,tree:0,climb:0,
     lead:false,anchor:null,tide:91,bells:[false,false],sun:false,facets:[true,true,true,true,false,false,true,false]}
   const level={id:60+id,lab:true,stock:{},blocks:l.blocks.map(b=>[...b,ROCK]),goals:[],traps:[],wards:[],gates:[],sources:[],portals:[],drains:[]}
   if(id===2){
     level.sources=[{x:66,y:39,r:2,t:WATER,start:0,until:Infinity}]
     level.drains=[[0,138,241,2],[241,157,59,3]]
   }
   this.world=new D.World(level,[],{},6411+id)
   if(id===1){
     for(const r of [[78,110,88,44],[230,110,89,44],[166,139,64,15]])this.world.rect(...r,WATER)
     for(const r of plugs)this.world.rect(...r,ICE)
   }
   this.retrace()
 }
 retrace(){if(this.id===4)this.rays=optics(this.s)}
 get ready(){
   const s=this.s
   switch(this.id){
    case 1:return s.thawed.every(Boolean)&&this.floors().length===5
    case 2:return s.tree>=1
    case 3:return s.bells.every(Boolean)
    case 4:return this.rays.lit.every(Boolean)
    default:return true
   }
 }
 get goal(){
   const s=this.s
   if(s.won)return 'Passage complete'
   if(this.id===0)return s.lines.length<2?'Bridge the two gaps':'Walk to the golden arch'
   if(this.id===1){
     if(!s.thawed.every(Boolean))return 'Thaw the ice seals  ·  '+s.thawed.filter(Boolean).length+' / 3'
     if(!this.ready)return !s.frozen?'Freeze both lakes in a single cast':s.freezeTime?'Frost is spreading…':'Ice fell short · Undo and try again'
   }
   if(this.id===2){
     if(!s.wet)return 'Guide spring water to the roots'
     if(!s.planted)return 'Plant a spore on the wet roots'
     if(!s.light)return 'Turn the mirror toward the tree'
     if(s.tree<1)return 'The giant is waking…'
     if(s.y>90)return 'Climb the tree'
     if(s.lines.length<2)return 'Bridge the canopy to the arch'
   }
   if(this.id===3){
     if(s.anchor===null||!onPlate(s.anchor))return 'Hold the gold plate to raise the tide'
     if(!this.ready)return 'Touch both bells  ·  '+s.bells.filter(Boolean).length+' / 2'
   }
   if(this.id===4){
     if(!this.rays.lit[0])return 'Light the rose star for a bridge'
     if(!s.sun)return 'Carry your lantern to the center'
     if(!this.ready)return 'Light all three stars  ·  '+this.rays.lit.filter(Boolean).length+' / 3'
   }
   return 'Walk to the golden arch'
 }
 get pressure(){const s=this.s;return (s.anchor!==null&&onPlate(s.anchor))||(s.y>=155&&onPlate(s.x))}
 remaining(tool){return this.l.kit[tool]-(this.s.used[tool]||0)}
 savePoint(){
   this.history.push({s:JSON.parse(JSON.stringify(this.s)),world:this.id<=2?this.world.snapshot():null})
   if(this.history.length>28)this.history.shift()
 }
 undo(){
   const old=this.history.pop()
   if(!old)return false
   this.s=old.s
   if(old.world)this.world.restore(old.world)
   this.retrace();return true
 }
 // Store dynamic cells only. Rebuild immutable rock from the level on load.
 serialize(){
   const w=this.world,cells=[]
   if(this.id<=2)for(let i=0;i<w.a.length;i++)if(w.a[i]>ROCK)cells.push(i,w.a[i],w.life[i],w.flow[i])
   return {id:this.id,s:this.s,cells,time:w.time,seed:w.seed}
 }
 restore(data){
   const w=this.world
   this.s=data.s
   for(let i=0;i<w.a.length;i++)if(w.a[i]>ROCK)w.a[i]=AIR
   for(let i=0;i<data.cells.length;i+=4)w.set(data.cells[i],data.cells[i+1],data.cells[i+2],data.cells[i+3])
   w.time=data.time;w.seed=data.seed;this.retrace()
 }
 floors(){
   const s=this.s,a=this.l.paths.concat(s.lines)
   if(this.id===1){
     for(const [x,u] of [[78,165],[230,318]]){
       let solid=true
       for(let i=x;i<=u;i++)if(this.world.a[110*W+i]!==ICE){solid=false;break}
       if(solid)a.push([x,110,u,110])
     }
   }
   if(this.id===2&&s.tree>=1)a.push([91,56,250,56])
   if(this.id===4){
     if(this.rays.lit[0])a.push([92,151,160,151])
     if(this.rays.lit[1]&&this.rays.lit[2])a.push([239,151,307,151])
   }
   return a
 }
 // Magnetize the ends of strokes to nearby rims, including earlier strokes.
 snap(x,y){
   let best=17,res=[clamp(Math.round(x),0,399),clamp(Math.round(y),6,174)]
   for(const [a,b,c,d] of this.floors())for(const p of [[a,b],[c,d]]){
     const r=dist(p,[x,y])
     if(r<best){best=r;res=p}
   }
   return res
 }
 line(x,y,u,v){
   let a=this.snap(x,y),b=this.snap(u,v)
   if(a[0]>b[0])[a,b]=[b,a]
   const error=dist(a,b)>this.l.reach?'Too long. Try a shorter span.':
     b[0]-a[0]<7?'Drag from one point to another.':
     Math.abs(a[1]-b[1])>(b[0]-a[0])*1.17?'Too steep to walk. Draw a gentler slope.':''
   return {path:[...a,...b],error}
 }
 act(tool,x,y,u=x,v=y){
   const s=this.s,w=this.world
   if(s.won)return ''
   if(tool==='walk'){
     if(s.climb)return 'Finish climbing first.'
     if(this.id===3&&s.lead&&near(x,y,136,151,23))x=136
     if(near(x,y,...this.l.exit,31))x=this.l.exit[0]
     this.savePoint();s.dest={x:clamp(x,7,392),y}
     return ''
   }
   if(!(tool in this.l.kit)||this.remaining(tool)<=0)return 'No charges left. Undo or restart to try another route.'
   let hit,action
   if(tool==='stone'){
     const {path,error}=this.line(x,y,u,v)
     if(error)return error
     const [a,b,c,d]=path
     action=()=>{
       s.lines.push(path)
       for(let px=a;px<=c;px++){
         const py=Math.round(b+(px-a)*(d-b)/(c-a))
         for(let j=0;j<4;j++)if(w.a[px+(py+j)*W]!==ROCK)w.set(px+(py+j)*W,STONE)
       }
     }
     x=c;y=d
   }else if(tool==='ember'){
     hit=plugs.findIndex(([a,b,c,d],i)=>!s.thawed[i]&&x>=a-15&&x<=a+c+15&&y>=b-17&&y<=b+d+17)
     if(hit<0)return 'Tap a glowing seal in the ice.'
     const [a,b,c,d]=plugs[hit]
     x=a+c/2;y=b+d/2
     action=()=>{
       s.thawed[hit]=true;w.rect(a,b,c,d,hit===1?WATER:AIR)
       for(let j=110;j<154;j++)for(let i=78;i<319;i++){
         if(w.a[j*W+i]===ICE&&near(i,j,x,y,55))w.set(j*W+i,WATER)
       }
     }
   }else if(tool==='frost'){
     if(y>=125&&y<171&&x>=160&&x<=235){
       x=clamp(Math.round(x),166,229);y=clamp(Math.round(y),139,153)
     }else{
       const pool=[[78,165],[230,318]].find(([a,b])=>x>=a-9&&x<=b+9&&y>=86&&y<=168)
       if(!pool)return 'Tap the blue water to cast Frost.'
       x=clamp(Math.round(x),...pool);y=clamp(Math.round(y),110,153)
     }
     if(w.a[y*W+x]!==WATER)return 'Thaw the plug first.'
     action=()=>{s.frozen=true;s.freezeTime=185;w.create(x+y*W,ICE,178)}
   }else if(tool==='spore'){
     if(!near(x,y,190,133,28))return 'Plant on the gnarled stump.'
     if(!s.wet)return 'The roots are dry. Guide the spring here first.'
     action=()=>{s.planted=true}
   }else if(tool==='turn'){
     if(this.id===2){
       if(!near(x,y,190,27,26))return 'Tap the brass mirror above the stump.'
       action=()=>{s.light=!s.light}
     }else{
       hit=mirrors.findIndex(p=>near(x,y,...p,20))
       if(hit<0)return 'Tap a numbered mirror. Its two neighbors turn too.'
       action=()=>{
         for(const i of linked(hit))s.facets[i]=!s.facets[i]
         this.retrace()
         // A vanishing light bridge returns the traveler to its nearest bank.
         if(!this.floors().some(([a,,b])=>s.x>=a-.5&&s.x<=b+.5)){
           s.x=[85,167,232,314].sort((a,b)=>Math.abs(a-s.x)-Math.abs(b-s.x))[0];s.dest=null
         }
       }
     }
   }else if(tool==='boots'){
     x=s.x;y=s.y
     action=()=>{s.lead=!s.lead;s.dest=null}
   }else if(tool==='anchor'){
     if(s.anchor===null&&s.y<155)return 'Sink to the lake bed before dropping the anchor.'
     x=s.x;y=s.y
     action=()=>{s.anchor=s.anchor===null?s.x:null}
   }
   this.savePoint();action()
   s.used[tool]=(s.used[tool]||0)+1;s.casts++
   this.emit(tool,x,y)
   return ''
 }
 halt(text){
   this.s.dest=null
   if(text)this.emit('stop',this.s.x,this.s.y,text)
 }
 waterStep(){
   const s=this.s
   s.tide+=clamp((this.pressure?48:91)-s.tide,-.66,.66)
   const inside=deep(s.x)
   const target=inside?(s.lead?156:pier(s.x)?143:s.tide):s.x<73?91:48
   s.y+=clamp(target-s.y,-1.33,1.7)
   if(s.dest&&Math.abs(target-s.y)<2){
     const dx=clamp(s.dest.x-s.x,-1.02,1.02),nx=s.x+dx
     s.face=Math.sign(dx)||s.face
     if(Math.abs(dx)<.01)this.halt()
     else if(inside&&!deep(nx)&&s.y>(nx<73?91:48)+3)this.halt('Float up to reach the bank.')
     else if(pier(nx)&&!pier(s.x)&&s.y<140)this.halt('Wear iron boots to pass underneath.')
     else if(!pier(nx)&&pier(s.x)&&!s.lead&&s.y<140)this.halt()
     else if(nx>=236&&s.x<236&&s.tide>52)this.halt('The sluice opens at high tide.')
     else {s.x=nx;s.walk+=Math.abs(dx)}
   }
   for(const [i,[x,y]] of [[201,48],[303,156]].entries())if(!s.bells[i]&&near(s.x,s.y,x,y,14)){
     s.bells[i]=true;this.emit('bell',x,y-12)
   }
 }
 walkStep(){
   const s=this.s
   if(s.climb){
     const target=s.climb===1?56:140
     s.y+=clamp(target-s.y,-1,1);s.walk+=1
     if(s.y===target)s.climb=0
     return
   }
   if(!s.dest)return
   const {x,y}=s.dest
   if(this.id===2&&s.tree>=1&&Math.abs(s.x-190)<1.4){
     if(s.y>125&&(y<95||x>240)||s.y===56&&y>116&&x<244){
       s.climb=s.y>125?1:-1;s.x=190;return
     }
   }
   let target=x
   if(this.id===2&&s.tree>=1&&(s.y>125&&y<95||s.y===56&&y>116&&x<244))target=190
   if(Math.abs(target-s.x)<.1){this.halt();return}
   const dx=clamp(target-s.x,-1.32,1.32)
   s.face=Math.sign(dx)
   const nx=s.x+dx
   if(this.id===1&&plugs.some(([a,b,c],i)=>!s.thawed[i]&&b<110&&nx>a-5&&nx<a+c+5))return this.halt('An ice pillar blocks your way.')
   const opts=[]
   for(const [a,b,c,d] of this.floors()){
     if(nx<a-1||nx>c+1)continue
     const z=b+(d-b)*clamp((nx-a)/(c-a),0,1)
     if(Math.abs(z-s.y)<=4)opts.push(z)
   }
   if(!opts.length)return this.halt(this.id===1?'Water must freeze before you cross.':this.id===4?'Light the stars to form a bridge.':'A gap ahead. Draw a stone path.')
   s.x=nx;s.y=Math.min(...opts);s.walk+=Math.abs(dx)
   if(this.id===4&&!s.sun&&Math.abs(s.x-200)<13){s.sun=true;this.retrace();this.emit('bell',200,140)}
 }
 tick(){
   const s=this.s,w=this.world
   if(s.won)return
   if(this.id===2||s.freezeTime>0)w.step()
   if(s.freezeTime>0){
     s.freezeTime--
     if(s.freezeTime===0&&!this.ready)this.emit('stop',0,0,'Frost has limited reach. Undo and try closer to the middle.')
   }
   if(this.id===2){
     if(!s.wet)for(let j=120;j<=137;j++)for(let i=173;i<=207;i++)if(!s.wet&&w.a[i+j*W]===WATER){
       s.wet=true;this.emit('wet',190,133)
     }
     if(s.planted&&s.light&&s.tree<1){
       s.tree=Math.min(1,s.tree+1/135)
       if(s.tree===1)this.emit('bloom',190,56)
     }
   }
   if(this.id===3)this.waterStep()
   else this.walkStep()
   if(!s.wisp&&near(s.x,s.y-11,...this.l.wisp,13)){s.wisp=true;this.emit('wisp',...this.l.wisp)}
   if(near(s.x,s.y,...this.l.exit,8)&&this.ready){
     s.won=true;s.dest=null;this.emit('won',s.x,s.y-15)
   }
 }
}
D.Wander={Journey,chapters,tools,mirrors,stars,plugs,rays,onPlate,deep,clamp,linked}
})(globalThis.Dust)
