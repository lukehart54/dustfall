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
assert.equal(new Set(tools).size,35)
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
