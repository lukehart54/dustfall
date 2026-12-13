/* The expedition is a directed graph. The two central paths can trade
   sides. An outer trail leads to the next landmark or its nearest
   ordinary room. Every room, including each Workshop, has a way forward. */
(function(D){
'use strict'
function expedition(seed){
 const rand=D.rng(seed*737)
 const rows=D.path.map((rooms,d)=>{
   const plain=D.routes(seed,d).filter(id=>id<15)
   let ids=plain
   if(d>=2){
     if(d%2)plain.reverse()
     const pair=[rooms.find(id=>id>=15),28+d]
     if(rand()<.5)pair.reverse()
     ids=[pair[0],...plain,pair[1]]
   }
   const positions=[[50],[28,72],[17,50,83],[14,38,62,86]][ids.length-1]
   return ids.map((id,i)=>({
     id,d,x:positions[i],y:[0,1,-1,1,-1,0,1,-1][(i*3+d+seed)%8],
     side:i<ids.length/2?-1:1,
     kind:id>=30?'workshop':id>=15?'trial':'room',next:[]
   }))
 })
 const nodes=rows.flat(),byId=new Map(nodes.map(n=>[n.id,n]))
 for(const [d,row] of rows.entries()){
   const next=rows[d+1]
   if(!next)continue
   for(const n of row){
     n.next=next.filter(k=>!d||n.side===k.side||k.kind==='room'&&(n.kind==='room'||k.id===13)).map(k=>k.id)
   }
 }
 // Two springs on opposite sides of the Vaults. The heart is earned
 // when the room is solved, never for previewing or merely entering.
 const near=rand()<.5?1:2
 rows[3][near].spring=true
 rows[5][3-near].spring=true
 return {rows,nodes,byId}
}
function roomFor(n,inv){
 const l=n.kind==='workshop'?D.workshop(n.id):D.chamber(n.id,inv)
 const title=l.title
 // The later basins adapt to drafts. Don't advertise a placeholder
 // reaction from a draft the player hasn't made.
 const slot=({6:4,10:5,12:4,13:6})[n.id]
 const unknown=slot!==undefined&&!inv[slot]
 const type=n.kind==='workshop'?'Workshop':n.kind==='trial'?'Master trial':n.spring?'Healing spring':!n.d?'Trailhead':n.d===7?'Final chamber':'Chamber'
 const mark=unknown?'crystal':l.machine?'gear':l.kit?'trial':n.spring?'heart':n.d===7?'sun':l.goals[0].t
 return {l,title,type,mark,unknown}
}
D.expedition=expedition
D.roomFor=roomFor
})(globalThis.Dust)
