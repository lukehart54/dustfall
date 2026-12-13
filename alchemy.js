/* The elements share the world's particle, lifetime and direction buffers.
   Only transient visual effects live outside the rewindable simulation. */
(function(D){
'use strict'
const {W,H,N,AIR,ROCK,STONE,SAND,WATER,FIRE,STEAM,WOOD,ICE,GLASS,VENT,COLD,GATE,OIL,FROST,ACID,SPORE,VINE,MIST,LAVA,
 SALT,BRINE,SNOW,SKY,DUST,CLOUD,GALE,SPARK,COPPER,WET,MAGNET,IRON,VOID,SIEVE,ECHO,SPRING,RAY,MIRROR,PRISM,
 SPONGE,NECTAR,POLLEN,BLOOM,EMBER,AMBER,PHOENIX,SKYSEED,CRYSTAL,DYNAMO,PLATE,BOILER,SLUICE,LIFT,BELT,RETURN,neighbors,liquid,gas,fuel,World}=D
const catalog=[
 ['Salt','fff3cf',160,'Dissolves into conductive brine. Carve channels through ice and snow even when you have no fire.'],
 ['Brine','50ffc5',0,'Saltwater carries sparks like a copper wire. Boil it to recover the salt.'],
 ['Snow','e4f8ff',160,'Drifts slowly, then piles up. Heat melts it to water. Salt turns it into brine.'],
 ['Skywater','ffaaff',0,'Aether turns water upside down for a moment. Catch it on a ceiling or wait for the pink rain.'],
 ['Stardust','fff390',0,'Sand lifted by Aether. Cools back into falling sand or crystallizes against a cold surface.'],
 ['Cloud','b9c6ff',32,'Paint a rain cloud. Spark makes a storm that showers charged droplets. Frost makes it snow.'],
 ['Gale','97fff2',10,'Place a wind eye. Its jet sweeps loose matter to the right until it meets a solid wall.'],
 ['Spark','fff579',110,'A short-lived, falling charge. Send it down copper, iron or brine to ignite fuel and boil water.'],
 ['Copper','ff995f',440,'Draw wires. A spark propagates along connected metal and brine. A charged tip can ignite a wick.'],
 ['Wet wick','59e3e4',0,'Water travels through a sponge in any direction. Heat a wet tip to release steam. Spore can take root here.'],
 ['Magnet','ff648d',12,'Attracts iron filings within 58 cells, even uphill. Build a hanging bridge that conducts sparks.'],
 ['Iron','aebdda',210,'A heavy powder that sinks through water and follows magnets. Settled iron can carry a spark.'],
 ['Void','aa79ff',6,'Place a hungry star. It pulls nearby powders, gases and liquids inward and consumes them. Walls block the pull.'],
 ['Sieve','a7c1a8',360,'A porous platform. Liquids pass straight through, leaving heavier grains behind.'],
 ['Echo','e29aff',80,'Make a shelf and feed it sand, salt, iron, snow or a liquid from above. Each tile remembers the sample and prints copies below.'],
 ['Geyser','55ceff',6,'Launches water up a narrow shaft. Place a roof or slope above it to redirect the spray.'],
 ['Sunray','ffe495',8,'A permanent beam to the right. Passes through glass, ignites fuel, boils water and fuses sand.'],
 ['Mirror','adf6ff',80,'Bends light around corners. A ray from the left turns up. An upward ray turns right. Make small separate mirrors.'],
 ['Prism','ffaeff',65,'Splits a beam. Heat goes straight, frost turns left, and green light turns right to grow vines from water.'],
 ['Sponge','f7ce64',180,'Wicks water along a connected path, even uphill. Heat the soaked end to make steam.'],
 ['Nectar','ff9e4e',140,'A slow golden liquid. Feed a vine for flowers, grow taller trees from Spore, or cook it into solid amber.'],
 ['Pollen','ffe665',150,'Floats down slowly. Dust water to turn it into nectar. A single spark ignites a drifting veil.'],
 ['Bloom','ff799b',90,'Fixed flowers shed drifting pollen. Grow them with Spore and water, or feed vines nectar.'],
 ['Ember','fe5b49',75,'Hot coals boil water and cook nectar. Brush Aether through the sparks above them to send a phoenix flying right.'],
 ['Amber','ffc340',0,'Heat seals nectar into a solid golden barrier. Acid can carve it open.'],
 ['Phoenix','ff7dad',0,'Aether touching flame hatches a fiery bird. It flies right over gaps, seeding fire as it goes.'],
 ['Skyseed','f0bdff',0,'A spore carried by Aether. It floats up to the roof, then takes root and sends flowering branches downward.'],
 ['Crystal','94fff6',0,'Frost awakens crystal spires in Spore. The growing tips freeze water. Heat turns the branches into water.'],
 ['Dynamo','ffdf61',3,'A clockwork heart. Touch it with Copper to send a pulse along the wire every second.'],
 ['Sensor','76ffe1',130,'When liquid or loose grains touch this plate, it sends power into adjacent Copper or machinery.'],
 ['Boiler','ff814b',140,'Wire this strip to power. Its hot surface boils water, melts snow and ice, and ignites fuel.'],
 ['Sluice','84baff',155,'A sealed hatch. A pulse opens the connected strip for falling grains and liquids. Feed it power to keep it open.'],
 ['Lift','ef9cff',3,'Connect a wire to the base of this fan. Power raises loose matter up to 92 cells in a narrow column.'],
 ['East belt','8eff97',490,'Draw a horizontal conveyor. Anything falling onto it rides to the right, even dry sand.'],
 ['West belt','ffa3bc',490,'Carries falling matter to the left. Stack opposing belts to make a switchback.']
]
catalog.forEach(([name,color,n,description],i)=>{
 const t=SALT+i;D.names[t]=name;D.colors[t]='#'+color;D.supply[t]=n;D.info[t]=description
})
const shelves={
 Basics:[STONE,SAND,WATER,FIRE,WOOD,ICE,OIL],
 Sky:[FROST,MIST,SNOW,CLOUD,GALE,SPARK,COLD],
 Garden:[SPORE,NECTAR,POLLEN,SPONGE,VINE,BLOOM,EMBER],
 Forge:[LAVA,ACID,SALT,COPPER,MAGNET,IRON,VENT],
 Arcana:[SPRING,SIEVE,VOID,ECHO,RAY,MIRROR,PRISM],
 Machines:[DYNAMO,PLATE,BOILER,SLUICE,LIFT,BELT,RETURN]
}
D.rares.push(SALT,SPARK,SNOW,NECTAR,EMBER,POLLEN,CLOUD,SPONGE,ECHO)
const nodes=new Set([MAGNET,VOID,GALE,SPRING,RAY,DYNAMO,LIFT])
const recipes=[
 [ICE,FROST,WATER,'Flash freeze'],[SNOW,FROST,STEAM,'Snowfall'],[CLOUD,MIST,FROST,'Cloud cradle'],
 [SKY,MIST,WATER,'Inverted tide'],[DUST,MIST,SAND,'Stardust'],[PHOENIX,MIST,FIRE,'Phoenix flight'],
 [VINE,SPORE,WATER,'Wildwood'],[BLOOM,VINE,NECTAR,'Flowering'],[NECTAR,POLLEN,WATER,'Liquid gold'],
 [AMBER,NECTAR,FIRE,'Amber casting'],[WET,SPONGE,WATER,'Capillary rise'],[BRINE,SALT,ICE,'Salt thaw'],
 [COPPER,SPARK,COPPER,'Live wire'],[PRISM,RAY,PRISM,'Spectrum'],[IRON,MAGNET,IRON,'Magnetic lift'],
 [ECHO,ECHO,SAND,'Replication'],[SPARK,SPARK,CLOUD,'Thunderhead'],
 [SKYSEED,MIST,SPORE,'Hanging garden'],[CRYSTAL,FROST,SPORE,'Crystal forest'],
 [PLATE,PLATE,WATER,'Water switch'],[SLUICE,DYNAMO,SLUICE,'Open sesame'],[BOILER,DYNAMO,BOILER,'Steam engine'],[LIFT,DYNAMO,LIFT,'Sand fountain']
]
Object.assign(D,{nodes,shelves,recipes})
const conductor=t=>t===COPPER||t===IRON||t===BRINE
const loose=t=>liquid(t)||gas(t)||t===SAND||t===IRON||t===FROST||t===SPORE||t===SALT||t===SNOW||t===POLLEN||t===EMBER||t===SPARK
const hot=t=>t===FIRE||t===VENT||t===LAVA||t===EMBER||t===PHOENIX
const inside=i=>i>W&&i<N-W&&i%W>0&&i%W<W-1
const P=World.prototype
P.flash=function(i,t){
 this.found.add(t)
 if(this.effects.length<64&&(this.effects.length<6||((i+this.time)%13===0)))
   this.effects.push({i,t,at:this.time})
}
P.create=function(i,t,age=0){
 this.set(i,t,age);this.flash(i,t)
}
P.hatch=function(i){this.create(i,PHOENIX,100)}
P.ignite=function(i){
 if(this.a[i]===OIL)this.countReaction(i,OIL)
 this.set(i,FIRE,88)
}
const motor=t=>t===BOILER||t===SLUICE||t===LIFT
P.pulse=function(i,signal=false){
 const a=this.a,l=this.life
 for(const d of neighbors){
   const j=i+d,b=a[j]
   if(conductor(b)&&!l[j]){
     l[j]=22;this.visited[j]=1
     if(b===COPPER)this.flash(j,COPPER)
   }else if(motor(b)&&l[j]<40){
     if(!l[j])this.flash(j,b)
     l[j]=84;this.visited[j]=1
   }else if(signal)continue
   else if(fuel(b))this.ignite(j)
   else if(b===WATER){this.earn(SPARK);this.set(j,STEAM,510)}
   else if(b===CLOUD&&!l[j]){l[j]=145;this.flash(j,SPARK)}
   else if(b===MIST)this.hatch(j)
 }
}
// The moving tip grows a trunk with alternating lateral branches. A direction
// of +/-1 belongs to a branch. Old stems never start another branch.
P.grow=function(i,stem=VINE){
 const a=this.a,l=this.life,d=this.flow[i],down=l[i]>200,age=l[i]-(down?200:0)
 if(!age||this.time%2)return
 l[i]=0
 const j=i+(down?W:-W)+d
 if(!inside(j))return
 if(age===1||a[j]&&a[j]!==WATER&&a[j]!==POLLEN&&a[j]!==MIST&&a[j]!==SPORE&&!(stem===CRYSTAL&&a[j]===FROST)){
   if(stem===CRYSTAL){this.flash(i,CRYSTAL);return}
   if(!a[i-1]||!a[i+1]){
     for(const k of [i,i-1,i+1,i-W,i+W])if(k===i||!a[k])this.set(k,BLOOM)
     this.flash(i,BLOOM)
   }
   return
 }
 if(stem===CRYSTAL&&a[j]===WATER){this.create(j,ICE,95);return}
 this.set(j,stem,age-1+(down?200:0),d)
 if(d){
   if(!a[i+d])this.set(i+d,stem)
 }else if(age%9===0&&age>9){
   const side=age%18?1:-1
   if(!a[i+side])this.set(i+side,stem,7+(age%11)+(down?200:0),side)
   if(stem===CRYSTAL&&!a[i-side])this.set(i-side,stem,7+(age%11),-side)
 }
}
P.special=function(i,t){
 const a=this.a,l=this.life,age=l[i]
 if(t===DYNAMO){
   if(this.time%60===1){this.pulse(i,true);l[i]=15}
   else if(age)l[i]--
   return true
 }
 if(t===PLATE){
   if(age)l[i]--
   else for(const d of neighbors)if(loose(a[i+d])&&!gas(a[i+d])||a[i+d]===PLATE&&l[i+d]===36){
     this.flash(i,PLATE);this.pulse(i,true);l[i]=36;break
   }
   return true
 }
 if(motor(t)){
   if(age){
     l[i]--
     // A single contact drives a connected bank. The pulse front cannot
     // loop back through a freshly energized cell.
     if(t!==LIFT)for(const d of neighbors){
       const j=i+d,b=a[j]
       if(age===84&&b===t&&l[j]<40){l[j]=84;this.visited[j]=1}
       if(t===BOILER){
         if(b===WATER)this.set(j,STEAM,520)
         else if(b===SNOW||b===ICE)this.set(j,WATER)
         else if(fuel(b))this.ignite(j)
       }
     }
   }
   return true
 }
 if(t===VINE){this.grow(i);return true}
 if(t===CRYSTAL){this.grow(i,t);return true}
 if(t===SKYSEED){
   if(i<2*W||a[i-W]&&!gas(a[i-W])){
     this.set(i,VINE,264);return true
   }
   return false
 }
 if(t===ICE){
   if(age){
     l[i]=0
     for(const d of neighbors)if(a[i+d]===WATER||a[i+d]===SKY)this.create(i+d,ICE,age-1)
   }
   return true
 }
 if(t===SKY||t===DUST){
   if(age<=1||i<2*W){this.set(i,t===SKY?WATER:SAND);return true}
   for(const d of neighbors)if(a[i+d]===COLD||a[i+d]===FROST){
     this.create(i,t===SKY?ICE:GLASS);return true
   }
   return false
 }
 if(t===PHOENIX){
   if(age<=1||a[i+1]&&!gas(a[i+1])&&!fuel(a[i+1])){this.set(i,FIRE,60);return true}
   this.set(i+1,PHOENIX,age-1)
   this.set(i,age%4?AIR:FIRE,18)
   return true
 }
 if(t===BLOOM){
   if((this.time+i*17)%97===0&&!a[i-W])this.set(i-W,POLLEN,300)
   return true
 }
 if(t===CLOUD){
   if(age){
     if(age===145)for(const d of neighbors)if(a[i+d]===CLOUD&&!l[i+d])l[i+d]=145
     l[i]--
   }
   if((this.time+i*7)%(age?6:24)===0&&!a[i+W]){
     this.earn(CLOUD)
     const storm=age&&age%18<7
     this.set(i+W,storm?SPARK:WATER,storm?76:0)
   }
   return true
 }
 if(t===ECHO){
   const b=a[i-W]===ECHO?l[i-W]:a[i-W]
   if(!age&&(liquid(b)||b===SAND||b===SALT||b===SNOW||b===IRON)){
     l[i]=b;this.flash(i,ECHO)
   }
   if(age&&(this.time+i)%5===0&&!a[i+W]){
     if(age===SAND)this.earn(ECHO)
     this.set(i+W,age,age===SAND?1:0)
   }
   return true
 }
 if(t===SPARK||conductor(t)){
   if(age){
     if(age===22||t===SPARK)this.pulse(i)
     if(!--l[i]&&t===SPARK){this.set(i,AIR);return true}
   }
   if(t===BRINE){
     for(const d of neighbors)if(hot(a[i+d])){
       this.set(i,SALT);if(!a[i-W])this.set(i-W,STEAM,510);return true
     }
   }
   return t===COPPER
 }
 if(t===SALT){
   for(const d of neighbors){
     const b=a[i+d]
     if(b===WATER||b===ICE||b===SNOW){
       this.earn(SALT);this.create(i+d,BRINE);this.set(i,BRINE);return true
     }
   }
   return false
 }
 if(t===SPONGE||t===WET){
   for(const d of neighbors){
     const b=a[i+d]
     if(t===SPONGE&&(b===WATER||b===WET)){
       if(b===WATER)this.set(i+d,AIR)
       this.earn(SPONGE);this.create(i,WET);return true
     }
     if(t===WET&&hot(b)){
       this.set(i,STEAM,520);return true
     }
   }
   return true
 }
 if(t===NECTAR||t===POLLEN||t===SNOW||t===EMBER){
   for(const d of neighbors){
     const j=i+d,b=a[j]
     if(t===POLLEN&&b===WATER){this.earn(POLLEN);this.create(j,NECTAR);this.set(i,NECTAR);return true}
     if(t===NECTAR&&b===VINE){this.create(j,BLOOM);this.set(i,BLOOM);return true}
     if(t===NECTAR&&hot(b)){this.earn(NECTAR);this.create(i,AMBER);return true}
     if(t===SNOW&&hot(b)){this.earn(SNOW);this.set(i,WATER);return true}
     if(t===EMBER){
       if(fuel(b))this.ignite(j)
       if(b===ICE)this.set(j,WATER)
       if(b===WATER){this.earn(EMBER);this.set(j,STEAM,520);if(++l[i]===6){this.set(i,AIR);return true}}
     }
   }
   if(t===POLLEN||t===SNOW){
     if(t===POLLEN&&age&&!--l[i]){this.set(i,AIR);return true}
     if((this.time+i)%3&&this.random()%3){
       if(this.random()%5===0){const j=i+(this.random()&1?1:-1);if(!a[j])this.move(i,j,0)}
       return true
     }
   }
   if(t===NECTAR&&this.time%2)return true
   return false
 }
 return true
}

// Ray segments stop at the first opaque cell. A linked patch of mirror or
// prism counts as one optic, so brush thickness doesn't bounce a ray in place.
P.trace=function(i,d=1,color=RAY,bounces=0){
 if(bounces>15||this.beams.length>=96)return
 const a=this.a,from=i
 do{i+=d}while(inside(i)&&(!a[i]||a[i]===GLASS||a[i]===STEAM||a[i]===FIRE||a[i]===SKY))
 this.beams.push([from,i,color])
 if(this.fixed&&this.time&&Math.abs(d)===1){
   this.rayPath??=new Uint8Array(N)
   this.rayPath.fill(1,Math.min(i,from)+1,Math.max(i,from))
 }
 if(!inside(i))return
 const b=a[i]
 const send=(dir,t)=>{
   let j=i
   while(a[j+dir]===b&&inside(j+dir))j+=dir
   this.trace(j,dir,t,bounces+1)
 }
 if(b===MIRROR){send(Math.abs(d)===1?-d*W:-d/W,color);return}
 if(b===PRISM&&color===RAY){
   const left=Math.abs(d)===1?-d*W:d/W
   this.flash(i,PRISM);send(left,FROST);send(-left,SPORE);send(d,FIRE);return
 }
 if(this.fixed&&!this.time)return
 if(color===FROST){
   if(b===WATER)this.create(i,ICE,95)
   if(b===LAVA)this.set(i,GLASS)
 }else if(color===SPORE){
   if(b===WATER||b===SPORE||b===WET)this.create(i,VINE,66)
   else if(b===SAND)this.create(i,BLOOM)
 }else{
   if(fuel(b))this.ignite(i)
   if(b===WATER)this.set(i,STEAM,520)
   if(b===ICE||b===SNOW)this.set(i,WATER)
   if(b===SAND)this.set(i,GLASS)
   if(b===NECTAR)this.create(i,AMBER)
   if(b===MIST)this.hatch(i)
   if(conductor(b)&&!this.life[i])this.life[i]=22
 }
}
P.pull=function(i,t){
 const a=this.a,x=i%W,y=i/W|0,r=t===MAGNET?58:29
 const minX=Math.max(1,x-r),maxX=Math.min(W-2,x+r)
 for(let v=Math.max(1,y-r);v<=Math.min(H-2,y+r);v++){
   for(let j=v*W+minX;j<=v*W+maxX;j++){
     const b=a[j]
     if(!b||this.visited[j]||(t===MAGNET?b!==IRON:!loose(b)))continue
     const dx=x-j%W,dy=y-v
     if(dx*dx+dy*dy>r*r)continue
     if(t===MAGNET&&!this.found.has(IRON))this.flash(j,IRON)
     if(t===VOID&&Math.abs(dx)<=1&&Math.abs(dy)<=1){this.set(j,AIR);continue}
     const u=Math.sign(dx),z=Math.sign(dy)*W,main=Math.abs(dx)>=Math.abs(dy)?u:z
     if(t===MAGNET&&this.life[j])this.special(j,IRON)
     if(!a[j+main])this.move(j,j+main,0)
     else if(!a[j+u+z]&&(!a[j+u]||!a[j+z]))this.move(j,j+u+z,0)
     else if(!a[j+u])this.move(j,j+u,0)
     else if(!a[j+z])this.move(j,j+z,0)
     else if(t===MAGNET){
       this.visited[j]=1
     }
   }
 }
}
P.fields=function(){
 this.effects=this.effects.filter(e=>this.time-e.at<24)
 this.beams.length=0
 this.rayPath?.fill(0)
 const a=this.a
 for(const t of nodes)for(let i=a.indexOf(t);i!==-1;i=a.indexOf(t,i+1)){
   if(t===RAY)this.trace(i)
   else if(t===MAGNET||t===VOID)this.pull(i,t)
   else if(t===LIFT&&this.life[i]){
     // Sweep from the top down so even a packed column can rise. Each
     // streamline ends at the first obstacle above its base.
     for(let u=-8;u<=8;u++){
       const base=i+u
       if(base%W-i%W!==u||!inside(base))continue
       let top=base
       while(base-top<92*W&&inside(top-W)&&(!a[top-W]||loose(a[top-W])))top-=W
       if(!u)this.beams.push([i,top,LIFT])
       for(let j=top;j<base;j+=W)if(a[j]&&!this.visited[j]){
         if(j>top&&!a[j-W])this.move(j,j-W,0)
         else if(j===top&&!a[j+(u<0?-1:1)])this.move(j,j+(u<0?-1:1),u<0?-1:1)
         else this.visited[j]=1
       }
     }
   }
   else if(t===SPRING){
     for(let u=-1;u<=1;u++){
       let j=i+u
       for(let h=1;h<=62;h++){if(!inside(j-W)||a[j-W]&&a[j-W]!==WATER)break;j-=W}
       if(this.time%3===0&&j!==i+u&&!a[j])this.set(j,WATER,0,u)
       if(!u)this.beams.push([i,j,t])
     }
   }else if(t===GALE){
     for(let h=-5;h<=5;h++){
       const s=i+h*W
       if(!inside(s))continue
       let end=s
       while(end-s<88&&inside(end+1)&&(!a[end+1]||loose(a[end+1])))end++
       for(let j=end-1;j>s;j--)if(a[j]&&!a[j+1]&&!this.visited[j])this.move(j,j+1,1)
       if(!h)this.beams.push([s,end,t])
     }
   }
 }
}
})(globalThis.Dust)
