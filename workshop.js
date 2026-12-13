/* Clockwork workshop. A blueprint starts at tick zero. Each second is
   judged separately, so a pile dumped into an altar cannot bank later beats. */
(function(D){
'use strict'
const {ROCK,STONE,SAND,WATER,STEAM,VENT,PLATE,COPPER,BOILER,SLUICE,LIFT,BELT,RETURN,DYNAMO,RAY,MIRROR,NECTAR,POLLEN,SALT,BRINE}=D
const plans=[
 ['Twin Falls','Split one spring',WATER,2,0],
 ['The Crossing','Cross two streams',BELT,3,1],
 ['The Tollgate','Build a water switch',PLATE,4,2],
 ['Sun Distillery','Turn light into steam',MIRROR,6,2],
 ['Honey Sky','Lift a river of gold',LIFT,5,0],
 ['The Crown Engine','Run three altars',DYNAMO,11,1]
]
D.plans=plans
D.workshop=function(id){
 const [title,theme,badge,par,biome]=plans[id-30]
 const l={id,machine:true,title,theme,badge,par,biome,blocks:[],wards:[],goals:[],traps:[],sources:[],drains:[],portals:[],gates:[],stock:{},hints:[],limit:1200}
 const kit=(...items)=>{
   l.kit=items.map(([t,n])=>{l.stock[t]=n;return t})
 }
 const box=(x,y,w,h,t=ROCK)=>l.blocks.push([x,y,w,h,t])
 const source=(x,y,t=WATER,r=3,period=2)=>{
   l.sources.push({x,y,t,r,period,start:0,until:Infinity})
   l.wards.push([x-10,y-17,21,21])
 }
 const goal=(x,y,t,min=12,base=true)=>{
   l.goals.push({x,y,t,max:min,w:15,h:20,label:D.names[t]})
   l.wards.push([x-17,y-24,35,26])
   if(base)box(x-23,y+1,47,10)
 }
 const help=(tip,a,b)=>{l.tip=tip;l.hints=[[a,b]]}
 box(0,151,23,29);box(378,148,22,32)
 if(id===30){
   kit([STONE,1330])
   source(200,25,WATER,6,1)
   goal(84,151,WATER,25);goal(316,151,WATER,25)
   box(178,147,45,33);box(187,134,27,14)
   l.guide=[[200,59,85,122],[200,59,315,122]]
   help('Draw both slopes, then press Run',
     'Each altar needs water every second. Use the dotted paths to build a roof under the spring.',
     'Start both lines at the same point in the middle of the falling water. Leave each far end just above its altar.')
 }else if(id===31){
   kit([BELT,735],[RETURN,830],[STONE,250])
   source(131,36,SAND,2,9);source(258,36,WATER,3,4)
   goal(73,155,WATER);goal(327,155,SAND,6)
   l.portals.push([193,87,286,73])
   box(180,88,28,5) // Stop fast grains on the inlet even if they fall two cells per tick.
   box(208,53,11,52);box(209,2,10,52);box(195,101,24,5)
   help('Cyan takes in grains. Pink sends them out.',
     'The falling sand belongs across the wall. A belt can deliver it to the cyan portal, then a second belt can catch it under the pink portal.',
     'Drag an East belt from under the sand to just short of the cyan ring. Start the next one below the pink ring. Carry water left below the wall on a West belt.')
 }else if(id===32){
   kit([COPPER,1030],[STONE,750],[BELT,380])
   source(127,34);source(274,34,SAND,2,8)
   box(107,77,39,4,PLATE);box(107,81,49,3,COPPER)
   box(250,1,5,91);box(294,1,5,91);box(255,88,39,4,SLUICE);box(239,88,16,4,COPPER)
   l.wards.push([255,39,39,53])
   goal(66,155,WATER);goal(337,155,SAND,7)
   help('Wire the wet Sensor to the sealed Sluice',
     'Wet the green plate to power its Copper tail. The blue bar under the sand opens only while it has power.',
     'Bridge the two orange contacts with Copper. Catch water below the left edge of the sensor with Stone. Lay an East belt under the sluice.')
 }else if(id===33){
   kit([MIRROR,100],[COPPER,700],[BOILER,210],[STONE,790])
   source(201,68,WATER,6,1)
   box(67,129,1,1,RAY);box(116,120,12,60)
   box(266,123,42,9);box(265,127,8,53)
   goal(152,157,WATER,14);goal(287,62,STEAM,8,false)
   help('Sunlight can power a Copper wire',
     'A Sunray striking Copper sends a pulse down the wire. Use a Mirror to turn the sunbeam upward before it hits the rock.',
     'Use two Mirrors to send the beam over the wall and under two Stone slopes. Catch it with a Copper wire touching the Boiler. Aim half of the water onto the Boiler below the steam altar.')
 }else if(id===34){
   kit([BELT,585],[RETURN,550],[STONE,490],[COPPER,725],[LIFT,1])
   source(199,52,WATER,5,5);source(253,46,POLLEN,3,22)
   box(327,153,1,1,DYNAMO);box(292,153,35,3,COPPER)
   box(221,1,7,78);box(174,146,58,34)
   goal(92,151,WATER,12);goal(290,76,NECTAR,6,false)
   help('Pollen turns Water into Nectar',
     'Send part of the spring into the pollen shower below the wall. A powered Lift pushes the golden mixture back up into the high altar.',
     'Place the Lift on the left end of the Copper wire. End an East belt just before it, under both pollen and water. Catch spare spring water with a West belt a little higher on the left.')
 }else{
   kit([COPPER,1220],[BOILER,205],[STONE,930],[BELT,640],[RETURN,600],[LIFT,1],[PLATE,140])
   source(116,46,SALT,3,12);source(201,35,WATER,7,4);source(305,88,SAND,2,12)
   goal(79,155,BRINE,10);goal(239,67,STEAM,9,false);goal(348,73,SAND,7,false)
   box(280,1,6,149);box(328,1,5,113)
   box(262,137,18,9,COPPER);box(286,137,57,9,COPPER)
   box(305,146,29,6)
   box(206,144,54,36)
   help('One Sensor can drive two machines',
     'Split water between the salt shower and a Boiler. A wet Sensor can power both the Boiler and a Lift. Find a way to connect the two Copper contacts below the wall.',
     'Lay the Sensor on a Copper strip under the right half of the spring. Run that wire to a Boiler under the steam altar, then around the wall. Feed sand under the short wall on an East belt to a Lift directly beneath its altar.')
 }
 return l
}
// Trace possible power paths while editing. A sensor still needs flowing
// material to switch on, and a live beam can be interrupted by a stream.
D.connections=function(w){
 if(!w.fixed||w.time)return null
 if(w.wiring?.plan===w.plan&&w.wiring.count===w.moves)return w.wiring
 const a=w.a,wire=[],live=new Uint8Array(a.length),missing=new Set()
 w.beams.length=0
 for(let i=a.indexOf(RAY);i!==-1;i=a.indexOf(RAY,i+1))w.trace(i)
 const add=j=>{if(!live[j]){live[j]=1;wire.push(j)}}
 for(const [,j] of w.beams)if(a[j]===COPPER)add(j)
 for(const t of [DYNAMO,PLATE])for(let i=a.indexOf(t);i!==-1;i=a.indexOf(t,i+1))add(i)
 for(let k=0;k<wire.length;k++){
   const i=wire[k],t=a[i],input=t===COPPER||t===DYNAMO||t===PLATE
   for(const d of D.neighbors){
     const j=i+d,b=a[j]
     if(input?(b===COPPER||b===BOILER||b===LIFT||b===SLUICE):(b===t&&t!==LIFT))add(j)
   }
 }
 for(const t of [BOILER,SLUICE,LIFT])for(let i=a.indexOf(t);i!==-1;i=a.indexOf(t,i+1)){
   if(!live[i]){missing.add(D.names[t]);break}
 }
 return w.wiring={plan:w.plan,count:w.moves,wire,missing:[...missing]}
}
// Machine strokes are straight by default on touch and desktop. Record the
// two endpoints, not every pointer event, for deterministic, compact replays.
D.sizes=[1,1.55,2.55,3.55,5.1]
// Pull wire ends onto nearby terminals. The final line is painted with
// the same stock and collision checks as any other piece.
function contact(w,t,x,y,r){
 let best=37,tx=x,ty=y
 for(let j=Math.max(1,y-6);j<=Math.min(D.H-2,y+6);j++)
 for(let i=Math.max(1,x-6);i<=Math.min(D.W-2,x+6);i++){
   const k=j*D.W+i,d=(x-i)**2+(y-j)**2,b=w.a[k]
   if(d>=best||b!==COPPER&&!(t===COPPER&&(b===LIFT||b===PLATE||b===SLUICE||b===BOILER||b===DYNAMO)))continue
   if(d<=(r+1)**2)return [x,y]
   best=d;tx=i;ty=j
 }
 return [tx,ty]
}
D.align=function(w,t,x,y,u,v,r){
 if((t===BELT||t===RETURN)&&Math.abs(v-y)<=6&&Math.abs(u-x)>14)v=y
 if(t===COPPER||t===PLATE||t===BOILER){
   ;[x,y]=contact(w,t,x,y,r)
   ;[u,v]=contact(w,t,u,v,r)
 }
 return [x,y,u,v]
}
D.buildPiece=function(w,line){
 let [t,size,x,y,u,v]=line
 if(w.time||!w.fixed||!line.every(Number.isInteger)||line.length!==6||
    t!==0&&!w.level.kit.includes(t)||!D.sizes[size]||size<0||
    Math.min(x,y,u,v)<0||Math.max(x,u)>=D.W||Math.max(y,v)>=D.H)return false
 const r=t?D.sizes[size]:Math.max(3,D.sizes[size])
 let count=0
 if(t===LIFT){
   // Snap the lift to a nearby contact. The sprite is much larger
   // than the single cell a wire must actually touch on a phone.
   let best=8*8+1,tx=u,ty=v
   for(let j=Math.max(4,v-8);j<=Math.min(D.H-5,v+8);j++)
   for(let i=Math.max(4,u-8);i<=Math.min(D.W-5,u+8);i++){
     const k=j*D.W+i,d=(j-v)**2+(i-u)**2
     if(d>=best||w.a[k]||w.ward[k])continue
     if(D.neighbors.some(n=>w.a[k+n]===COPPER||w.a[k+n]===DYNAMO||w.a[k+n]===PLATE)){
       tx=i;ty=j;best=d
     }
   }
   count=w.paint(tx,ty,t,0)
 }else if(D.nodes.has(t))count=w.paint(u,v,t,0)
 else{
   ;[x,y,u,v]=D.align(w,t,x,y,u,v,r)
   const n=Math.max(1,Math.abs(u-x),Math.abs(v-y))
   for(let i=0;i<=n;i++)count+=w.paint(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n),t,r)
 }
 if(!count)return false
 w.plan.push(line);w.moves++
 return true
}
D.blueprint=(id,plan)=>{
 const bytes=[1,id]
 for(const [t,size,x,y,u,v] of plan)bytes.push(t,size|((x>>8)<<3)|((u>>8)<<4),x&255,y,u&255,v)
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
}
D.readBlueprint=function(code){
 if(!/^[A-Za-z0-9_-]{11,1603}$/.test(code)||code.length%8!==3)return null
 const bytes=Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 const [version,id]=bytes,plan=[]
 if(version!==1||!plans[id-30]||bytes.length%6!==2)return null
 for(let i=2;i<bytes.length;i+=6){
   const [t,f,x,y,u,v]=bytes.slice(i,i+6)
   if(f>31)return null
   plan.push([t,f&7,x+(f&8?256:0),y,u+(f&16?256:0),v])
 }
 return {id,plan}
}
D.World.prototype.checkMachine=function(){
 let all=true
 const end=this.time%60===0
 for(const g of this.goals){
   // Consume overflow too. A full receiver cannot obstruct the stream.
   const min=g.max
   g.max=D.N;this.collect(g);g.max=min
   if(end){
     g.last=g.n;g.best=Math.max(g.best||0,g.n);g.n=0
     if(g.last<min)all=false
   }
 }
 if(!end)return
 this.beats=all?this.beats+1:0
 this.bestBeats=Math.max(this.beats,this.bestBeats)
 if(this.beats===3)this.stage=this.goals.length
 else if(this.time>=this.level.limit)this.lost=true
}
})(globalThis.Dust)
