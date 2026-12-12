const assert=require('node:assert/strict')
require('../engine')
require('../chambers')
require('../seals')
const {base,area,draft,seal}=globalThis.Dust
for(let seed=1;seed<=1000;seed++){
 const inv=base.slice()
 for(const depth of [2,5,7]){
  if(depth===2)inv.push(draft(seed,0,inv)[seed%3])
  if(depth===5){inv.push(draft(seed,2,inv)[(seed>>2)%3]);inv.push(draft(seed,4,inv)[(seed>>4)%3])}
  const {cells,size,types,moves,stock,mod}=seal(seed,depth,inv)
  assert(cells.some(Boolean))
  assert(types.every(t=>inv.includes(t)))
  for(const {t,index} of moves){
   assert(stock[t]-->0)
   for(const j of area(t,index,size))cells[j]=(cells[j]+mod-1)%mod
  }
  assert(!cells.some(Boolean))
 }
}
console.log('3,000 generated seals solved')
