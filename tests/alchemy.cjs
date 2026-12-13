const assert=require('node:assert/strict')
require('../engine.js')
require('../alchemy.js')
require('../powers.js')
require('../chambers.js')
require('../experiments.js')
const D=globalThis.Dust
const tools=Object.values(D.shelves).flat()
const lab=(seed=1)=>new D.World(D.chamber(14),tools,{},seed)
const step=(w,n)=>{for(let k=0;k<n;k++)w.step()}
const count=(w,t)=>w.a.reduce((n,b)=>n+(b===t),0)
assert.equal(new Set(tools).size,42)
assert(D.rares.every(t=>tools.includes(t)&&D.supply[t]>0))
for(let i=0;i<100;i++){
 const inventory=D.base.slice()
 for(const depth of [0,2,4]){
   const draft=D.draft(i,depth,inventory)
   assert.equal(new Set(draft).size,3)
   assert(draft.every(t=>!inventory.includes(t)))
   inventory.push(draft[i%3])
 }
}
for(const [product,,,name] of D.recipes){
 const w=lab(7563)
 D.experiment(w,product)
 const frame=w.snapshot()
 step(w,product===D.COPPER?440:265)
 assert(w.found.has(product),name)
 if(product===D.ICE)assert(count(w,D.ICE)>2800)
 if(product===D.SKYSEED)assert(count(w,D.BLOOM)>5)
 if(product===D.SPARK)assert(w.found.has(D.COPPER),'Storm should power copper')
 if(product===D.COPPER||product===D.PHOENIX)assert(count(w,D.WOOD)<10,name)
 const end=w.snapshot()
 w.restore(frame);step(w,product===D.COPPER?440:265)
 assert.deepEqual(w.snapshot(),end,'Failed rewind for '+name)
 console.log('Pass',name)
}
{
 const w=lab()
 w.rect(120,85,68,5,D.SIEVE)
 w.rect(124,74,14,2,D.WATER)
 w.rect(167,74,6,2,D.SAND)
 step(w,14)
 assert(w.a.slice(96*D.W).includes(D.WATER))
 assert(!w.a.slice(90*D.W).includes(D.SAND))
}
{
 const w=lab()
 w.paint(150,110,D.VOID,4);w.rect(162,114,6,6,D.SAND);step(w,50)
 assert.equal(count(w,D.SAND),0)
}
{
 const w=lab()
 w.paint(156,89,D.GALE,4);w.paint(160,89,D.SAND,1);step(w,40)
 assert(w.a.indexOf(D.SAND)%D.W>=197)
 w.paint(300,143,D.SPRING,4);step(w,20)
 assert(w.a.slice(0,100*D.W).includes(D.WATER))
}
console.log('Draft, rewind, sieve, void, gale and geyser passed')

{
 const w=lab(),gate=90*D.W+175
 w.rect(168,90,14,3,D.SLUICE)
 w.rect(128,90,40,1,D.COPPER)
 w.rect(175,83,1,1,D.SAND)
 step(w,20)
 assert.equal(w.a[gate-D.W],D.SAND)
 w.paint(127,90,D.DYNAMO,1)
 step(w,110)
 assert(w.a.indexOf(D.SAND)>gate,'Closed sluice should pass sand after the pulse')
 w.paint(127,90,0,1)
 step(w,200)
 assert(!w.life[gate],'Sluice must close when unpowered')
}
{
 const w=lab()
 w.rect(90,110,2,1,D.PLATE)
 w.rect(92,110,26,1,D.COPPER)
 w.rect(118,110,8,1,D.BOILER)
 w.rect(120,109,1,1,D.ICE)
 step(w,50)
 assert.equal(count(w,D.ICE),1)
 w.rect(87,90,8,1,D.SAND)
 step(w,45)
 assert(count(w,D.STEAM)>0,'Dry grains should trigger the plate, then melt and boil a frozen drop')
}
{
 const w=lab()
 w.paint(185,140,D.LIFT,1);w.paint(185,141,D.DYNAMO,1)
 w.rect(172,82,25,2,D.STONE);w.rect(181,118,8,2,D.SAND)
 step(w,55)
 assert(w.a.slice(84*D.W,90*D.W).includes(D.SAND))
 assert(!w.a.slice(0,82*D.W).includes(D.SAND),'The lift must stop at solid roofs')
}
console.log('Sensor, sluice cutoff, boiler and powered lift passed')
