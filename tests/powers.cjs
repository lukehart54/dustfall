const assert=require('node:assert/strict')
for(const name of ['engine','alchemy','powers','chambers','daily'])require('../'+name+'.js')
const D=globalThis.Dust
const {W,SAND,WATER,FIRE,OIL,WOOD,STONE,FROST,ICE,SPORE,VINE,GLASS,ACID,MIST,LAVA,SPARK,SALT,SNOW,POLLEN,NECTAR,EMBER,SPONGE,ECHO,CLOUD}=D
function world(){
 const w=new D.World(D.chamber(14),Object.values(D.shelves).flat())
 w.charges={wind:1,sun:1,gate:1}
 return w
}
function tick(w,n=10){while(n-->0)w.step()}
const recipes={
 [OIL]:FIRE,[FROST]:WATER,[ACID]:GLASS,[SPORE]:WATER,[MIST]:SAND,[LAVA]:WATER,[SPARK]:WATER,[SALT]:WATER,[SNOW]:FIRE,
 [NECTAR]:FIRE,[EMBER]:WATER,[POLLEN]:WATER,[SPONGE]:WATER,[CLOUD]:0,[ECHO]:SAND
}
for(const t of D.rares){
 const w=world(),n=recipes[t],index=125+104*W
 w.level.contract=D.contract(D.chamber(2),[...D.base,t])
 assert(D.tasks[t])
 w.rect(97,105,58,2,STONE)
 if(t!==D.CLOUD){w.set(index-1,STONE);w.set(index+1,STONE)}
 if(t===ECHO){
   w.set(index+W,0);w.set(index,ECHO);w.set(index-W,SAND)
 }else{
   w.set(index,n,n===FIRE?99:0);w.set(index-W,t,t===MIST||t===SPARK?80:0)
 }
 const frame=w.snapshot()
 tick(w,51)
 assert(w.fulfilled,D.names[t]+' did not earn a shard')
 w.restore(frame)
 assert(!w.fulfilled)
}
console.log('All 15 optional reactions earn a shard and rewind')
for(const name of ['gate','sun','wind']){
 const w=world()
 w.rect(100,100,20,20,1,w.ward)
 assert(w.cast(name,105,105,222,70))
 assert.equal(w.charges[name],1)
 if(name==='gate')assert(w.cast(name,140,105,105,105))
 if(name!=='sun')assert(w.cast(name,149,98,150,99))
 w.paint(163,100,SAND,5)
 assert.equal(w.cast(name,155,100,257,115),'')
 assert(w.cast(name,155,100,257,115))
 tick(w,16)
 const snapshot=w.snapshot()
 tick(w,27)
 const after=w.snapshot()
 w.restore(snapshot);tick(w,27)
 assert.deepEqual(w.snapshot(),after)
 tick(w,540);assert.equal(w.casts.length,0)
}
{
 const w=world()
 w.rect(224,0,1,180,STONE)
 w.paint(168,101,WATER,5)
 w.cast('wind',157,103,280,103)
 tick(w,130)
 for(let i=0;i<w.a.length;i++)if(w.a[i]===WATER)assert(i%W<224)
}
{
 const w=world()
 w.rect(223,114,6,3,ICE);w.rect(219,117,16,5,STONE);w.rect(330,91,6,8,WOOD)
 w.cast('sun',220,105)
 tick(w,24)
 assert(w.a.includes(WATER));assert(!w.a.includes(ICE));assert(w.a.includes(WOOD))
}
console.log('Charge limits, ward checks, rewind, duration, collision and heat passed')
