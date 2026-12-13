// Guard the three old one-action wins and common shortcuts. Intentionally
// allow creative solutions that beat par when the reactions really work.
const {pathFor,solve}=require('./daily.cjs')
const assert=require('node:assert/strict')
const D=globalThis.Dust
for(const day of [20800,20805,20819]){
 const old={21:['cast',93,101,251,53],22:['cast',208,115],23:['cast',97,97,279,103]}
 for(const [key,cast] of Object.entries(old)){
   const id=Number(key)
   assert(!solve(id,day,[cast]).won,'Old shortcut in chamber '+id)
 }
}
for(const id of [21,22,23,36,37,38]){
 const l=D.dailyRoom(id,20800)
 for(const action of pathFor(l).filter(Array.isArray)){
   assert(!solve(id,20800,[action]).won,'Single gesture cleared '+l.title)
 }
}
const heat=solve(22,20800,[['cast',126,117]])
assert.equal(heat.stage,1)
assert.equal(heat.goals[1].n,0,'Sunburst must leave the steam task intact')
assert(solve(22,20800,[[D.EMBER,97,113,159,113],200,[D.MIST,215,95]]).won)
const air=()=>new D.World(D.dailyRoom(22,20800),[D.MIST])
for(const blocked of [false,true]){
 const w=air(),i=50*D.W+120
 w.set(i,D.MIST,220);w.set(i+D.W*8,D.EMBER)
 if(blocked)w.set(i+D.W*4,D.GLASS)
 w.react(i,D.MIST)
 assert.equal(w.a[i],blocked?D.MIST:D.PHOENIX)
}
for(const id of [23,38]){
 const l=D.dailyRoom(id,20800),w=new D.World(l,l.kit)
 const t=id===23?D.MIST:D.FROST
 const {x,y}=l.sources[0],at=y+20
 assert(!w.cast('gate',x,at,x+(l.flipped?-40:40),at))
 w.rect(x-8,at-8,17,17,D.WATER)
 const before=w.snapshot()
 assert(w.paint(x,at,t,1))
 assert.equal(w.casts[0].infusion,t)
 assert.equal(w.stock[t],before.stock[t]-1)
 w.restore(before)
 assert.equal(w.casts[0].infusion,undefined)
}
console.log('Single gestures, shortcut regression, heat shielding and full inlet infusion passed')
