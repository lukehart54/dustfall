/* Powers are finite changes to the simulation. The canvas only draws them.
   Cast geometry, time remaining, stock and stroke count rewind with the board. */
(function(D){
'use strict'
const {W,H,World,WATER,ICE,STEAM,FIRE,FROST,SNOW,CRYSTAL,LAVA,GLASS,SAND,IRON,SPARK,SALT,SPORE,POLLEN,EMBER,
 NECTAR,AMBER,MIST,SKY,WET,BRINE,COPPER,liquid,gas,fuel}=D
const powers={
 wind:{name:'Slipstream',color:'#75ffdf',desc:'Drag a wind tunnel through grains or liquid. It carries them along the arrow, even uphill.',short:'Drag from the flow toward its destination',duration:420,range:184,r:11},
 sun:{name:'Sunburst',color:'#ffae55',desc:'Tap for an expanding wave of heat. Melt ice, boil water, ignite fuel or power a wire across a ward.',short:'Tap near the edge of a ward to send heat inside',duration:44,range:0,r:46},
 gate:{name:'Waygate',color:'#dc9bff',desc:'Drag from a stream to open air. Matter enters blue and leaves pink. Touch blue with Aether or Frost to transform the flow.',short:'Drag from the stream to open air beyond a wall',duration:540,range:250,r:8}
}
function mobile(t){
 return liquid(t)||gas(t)||t===SAND||t===IRON||t===FROST||t===SPORE||t===SALT||t===SNOW||t===POLLEN||t===EMBER||t===SPARK
}
const P=World.prototype
P.aim=function(kind,x,y,u=x,v=y){
 const {r,range,duration}=powers[kind],dx=u-x,dy=v-y,len=Math.hypot(dx,dy)
 const scale=len?Math.min(1,range/len):0
 u=x+Math.round(dx*scale);v=y+Math.round(dy*scale)
 let error=''
 if(!this.charges[kind])error='No charges left · Undo or reset to try again'
 else if(this.ward[x+W*y])error='Start the cast outside the violet ward'
 else if(kind!=='sun'&&len<19)error='Drag farther to aim the power'
 else if(kind==='gate'){
   if(this.ward[u+W*v])error='Place both gates outside the violet ward'
   else if(this.a[u+W*v]&&!mobile(this.a[u+W*v]))error='Place the exit in open air'
 }
 return {kind,x,y,u,v,r,left:duration,error}
}
P.cast=function(kind,x,y,u,v){
 const s=this.aim(kind,x,y,u,v)
 if(s.error)return s.error
 this.charges[kind]--
 this.casts.push(s)
 if(this.casts.length>12)this.casts.shift()
 return ''
}
function heat(w,i){
 const b=w.a[i]
 if(!b)return
 if(b===WATER||b===SKY||b===WET)w.set(i,STEAM,510)
 else if(b===ICE||b===SNOW||b===CRYSTAL||b===FROST)w.set(i,WATER)
 else if(b===NECTAR)w.create(i,AMBER)
 else if(b===MIST)w.hatch(i)
 else if(b===SAND)w.set(i,GLASS)
 else if(b===COPPER||b===IRON||b===BRINE)w.life[i]=22
 else if(b===D.BLOOM){
   w.found.add('solar');w.hatch(i)
 }else if(fuel(b))w.ignite(i)
}
function sun(w,s,age){
 const outer=Math.min(s.r,age*2+2),inner=age*2
 if(inner>=s.r)return
 // Each cell is crossed once. Ice left in the wake becomes water, never
 // two reactions from the same pass of the wave.
 for(let y=Math.max(1,s.y-outer);y<=Math.min(H-2,s.y+outer);y++)
 for(let x=Math.max(1,s.x-outer);x<=Math.min(W-2,s.x+outer);x++){
   const d=(x-s.x)**2+(y-s.y)**2
   if(d>=inner*inner&&d<outer*outer)heat(w,x+y*W)
 }
}
function gate(w,s){
 for(let y=-s.r;y<=s.r;y++)for(let x=-s.r;x<=s.r;x++){
   if(x*x+y*y>s.r*s.r||Math.min(s.x+x,s.u+x,s.y+y,s.v+y)<1||
      Math.max(s.x+x,s.u+x)>=W-1||Math.max(s.y+y,s.v+y)>=H-1)continue
   const i=s.x+x+(s.y+y)*W,j=s.u+x+(s.v+y)*W
   const b=w.a[i]
   if(!b||w.visited[i]||!mobile(b))continue
   if(b===MIST||b===FROST){
     if(s.infusion!==b)w.flash(i,b)
     s.infusion=b;w.set(i,0);continue
   }
   if(w.a[j]||w.ward[j])continue
   if(s.infusion===FROST&&(b===WATER||b===STEAM)){
     w.found.add('snowgate');w.set(i,0);w.set(j,SNOW)
   }else if(s.infusion===MIST&&(b===WATER||b===SAND)){
     w.found.add('stargate');w.set(i,0);w.set(j,b===SAND?D.DUST:SKY,144)
   }else w.move(i,j,0)
 }
}
// Integer streamlines, processed furthest downstream first. Dense sheets of
// water move together and cannot tunnel through a thin barrier or a corner.
function wind(w,s,age){
 const len=Math.hypot(s.u-s.x,s.v-s.y),dx=(s.u-s.x)/len,dy=(s.v-s.y)/len
 const ax=Math.min(s.x,s.u)-s.r,bx=Math.max(s.x,s.u)+s.r
 const ay=Math.min(s.y,s.v)-s.r,by=Math.max(s.y,s.v)+s.r
 const vx=Math.round(dx*(age+1))-Math.round(dx*age),vy=Math.round(dy*(age+1))-Math.round(dy*age)
 const ox=vx>0?-1:1,oy=vy>0?-1:1
 const startX=Math.max(1,ax),endX=Math.min(W-2,bx),startY=Math.max(1,ay),endY=Math.min(H-2,by)
 const a=w.a
 if(s.bolt)s.bolt--
 for(let y=oy<0?endY:startY;y<=endY&&y>=startY;y+=oy)
 for(let x=ox<0?endX:startX;x<=endX&&x>=startX;x+=ox){
   const i=x+y*W,b=a[i]
   if(!b||w.visited[i]||!mobile(b))continue
   const d=(x-s.x)*dx+(y-s.y)*dy
   if(d<0||d>len||Math.abs((x-s.x)*dy-(y-s.y)*dx)>s.r)continue
   if(b===SPARK){
     // An electric front follows the breeze, grounding on the first obstacle.
     w.set(i,0)
     if(!s.bolt){
       s.bolt=24;s.origin={x,y}
       w.found.add('tempest')
       for(let k=1;k<=len-d;k++){
         const u=x+Math.round(k*dx),v=y+Math.round(k*dy),j=u+v*W
         if(u<1||u>=W-1||v<1||v>=H-1)break
         s.end={x:u,y:v}
         if(a[j]&&!mobile(a[j])){
           if(a[j]===COPPER)w.life[j]=22
           if(fuel(a[j]))w.ignite(j)
           break
         }
         w.pulse(j)
       }
     }
     continue
   }
   if(b!==SAND&&w.react(i,b))continue
   if(gas(b)&&w.life[i]&&!--w.life[i]){w.set(i,0);continue}
   const j=i+vx+vy*W
   if(!a[j]&&(!vx||!vy||!a[i+vx]||!a[i+vy*W]))w.move(i,j,vx)
   else if(j===i)w.visited[i]=1
 }
}
const handlers={wind,gate,sun}
P.magicStep=function(){
 for(const s of this.casts)handlers[s.kind](this,s,powers[s.kind].duration-s.left--)
 if(this.casts.some(s=>s.left<=0))this.casts=this.casts.filter(s=>s.left>0)
}
// Offer a small, optional use for the newest tool outside its usual basin.
const tasks={
 [D.OIL]:['Ignite oil','Touch a pool of Oil with Fire.'],
 [FROST]:['Freeze water','Dust water with Frost.'],
 [D.ACID]:['Dissolve glass','Heat sand with fire to make glass. Drip Acid on it.'],
 [SPORE]:['Root a vine','Drop Spore onto water.'],
 [MIST]:['Lift stardust','Touch the surface of a sand pile with Aether.'],
 [LAVA]:['Quench lava','Pour Lava over water to make glass.'],
 [SALT]:['Mix brine','Drop Salt into water.'],
 [SPARK]:['Boil by spark','Touch water with a Spark.'],
 [SNOW]:['Melt snow','Drop Snow onto Fire or a hot vent.'],
 [NECTAR]:['Cast amber','Cook Nectar with Fire.'],
 [EMBER]:['Boil by ember','Drop an Ember into water.'],
 [POLLEN]:['Brew nectar','Dust the surface of water with Pollen.'],
 [D.CLOUD]:['Make rain','Paint a small Cloud in open air.'],
 [D.SPONGE]:['Soak a wick','Touch water with a strip of Sponge.'],
 [D.ECHO]:['Copy sand','Draw an Echo shelf. Let sand rest on it.']
}
D.tasks=tasks
D.contract=(room,inv)=>{
 if(room.kit||room.lab||!room.id)return 0
 const reserved=room.goals[0].reagent
 return inv.slice(4).reverse().find(t=>t!==reserved)||reserved||0
}
D.powers=powers
D.infusions={
 tempest:{name:'Storm current',kind:'wind',t:SPARK,result:'Lightning',desc:'Drop a spark in a Slipstream. A bolt travels down the current and can light a wick or charge a wire.'},
 snowgate:{name:'Snow gate',kind:'gate',t:FROST,result:'Snowfall',desc:'Feed Frost to a Waygate entrance. Water and steam leave the exit as snow.'},
 stargate:{name:'Star gate',kind:'gate',t:MIST,result:'Lift',desc:'Feed Aether to the entrance. Water and sand emerge as skywater and stardust. Frost changes it back to a snow gate.'},
 solar:{name:'Solar bloom',kind:'sun',t:D.BLOOM,result:'Phoenix flock',desc:'Catch flowers in a Sunburst. Each bloom hatches a phoenix that carries fire to the right.'}
}
for(const [key,r] of Object.entries(D.infusions))D.recipes.push([key,r.kind,r.t,r.name])
})(globalThis.Dust)
