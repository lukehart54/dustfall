const assert=require('node:assert/strict')
for(const m of ['engine','alchemy','chambers','workshop','expedition'])require('../'+m+'.js')
const D=globalThis.Dust
const layouts=new Set()
for(let seed=1;seed<=500;seed++){
 const graph=D.expedition(seed)
 const {nodes,rows,byId}=graph
 const layout=rows.map(r=>r.map(n=>n.id)).join()
 assert.equal(layout,D.expedition(seed).rows.map(r=>r.map(n=>n.id)).join())
 layouts.add(layout)
 assert.equal(rows.length,8)
 assert.equal(byId.size,26)
 assert.equal(nodes.length,byId.size)
 assert.equal(nodes.filter(n=>n.spring).length,2)
 const seen=new Set([0])
 for(const n of nodes){
   assert(seen.has(n.id))
   if(n.d===7){assert.equal(n.next.length,0);continue}
   assert(n.next.length>=2&&n.next.length<=3)
   assert(n.next.some(id=>id<15))
   for(const id of n.next){
     assert.equal(byId.get(id).d,n.d+1)
     seen.add(id)
   }
 }
 assert.notDeepEqual(byId.get(1).next,byId.get(2).next)
}
assert(layouts.size>20)
const graph=D.expedition(9)
for(const rare of D.rares){
 const draft=[...D.base,rare,rare,rare]
 for(const n of graph.nodes){
   const room=D.roomFor(n,draft)
   assert(!room.unknown&&room.title&&room.l.goals.length)
   assert.equal(D.roomFor(n,D.base).unknown,[6,10,12,13].includes(n.id))
 }
}
console.log('Pass 500 seeds, reachable branches, exits, draft-dependent previews and healing springs')
