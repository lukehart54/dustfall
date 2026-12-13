// Build, rewind and run again using exactly the same seed as the browser.
const assert=require('node:assert/strict')
const {make,draw}=require('./workshop.cjs')
const D=globalThis.Dust
const {STONE,COPPER,BELT,RETURN,LIFT,BOILER,MIRROR,ECHO,PRISM}=D
const machines=[
 [[STONE,115,96,67,126],[STONE,144,92,163,105],[COPPER,125,82,125,137],[COPPER,125,137,196,137],[COPPER,196,137,202,100],[BELT,215,125,278,125],[BELT,300,115,346,115]],
 [[COPPER,55,122,55,149],[COPPER,55,149,120,161],[LIFT,76,150],[RETURN,144,119,82,119],[COPPER,120,161,211,161],[COPPER,211,161,236,142],[BOILER,236,142,317,142],[STONE,215,77,281,110]],
 [[RETURN,180,102,77,123],[COPPER,190,76,216,138],[BOILER,216,137,252,137],[BELT,253,118,311,118],[STONE,253,77,257,94]],
 [[RETURN,190,58,104,58],[BELT,191,87,244,87],[MIRROR,72,110,72,119],[MIRROR,72,71,72,77],[COPPER,346,132,316,137],[BOILER,282,137,336,137],[STONE,246,80,319,119]],
 [[ECHO,114,66,128,66],[RETURN,135,99,66,99],[ECHO,229,70,249,70],[RETURN,237,105,189,105],[BELT,238,119,313,119],[STONE,356,78,317,111]],
 [[COPPER,39,141,81,139],[BOILER,69,139,139,139],[STONE,131,81,90,118],[RETURN,222,95,181,95],[BELT,225,75,252,75]],
 [[BELT,296,73,354,73],[PRISM,184,86,184,96],[MIRROR,184,44,184,55],[MIRROR,184,138,184,147],[BELT,183,32,262,32],[BELT,72,121,139,121]]
]
module.exports=machines
if(require.main===module){
 // Approach a ray from either parity. Fast grains cannot tunnel through.
 for(const y of [88,89]){
   const w=make(51)
   w.set(y*D.W+98,D.SAND)
   for(let j=0;j<5;j++)w.step()
   assert.equal(w.a[91*D.W+98],D.GLASS)
 }
 for(const [i,plan] of machines.entries()){
   const id=45+i
   assert.equal(D.eclipseId(20800+i),id)
   assert.equal(D.eclipseId(20800+i-machines.length),id)
   const w=make(id)
   assert.deepEqual(w.level.sources.map(s=>s.start).slice(-2),[1,2])
   for(const line of plan)draw(w,line)
   assert(w.moves<=w.level.par)
   assert.deepEqual(D.connections(w).missing,[])
   const start=w.snapshot()
   const milestones=[]
   while(!w.won&&!w.lost){
     const last=w.stage
     w.step()
     if(w.stage>last){
       assert.equal(w.time%60,0)
       assert.equal(w.stage,last+1)
       milestones.push(w.time)
       assert(w.goals.slice(0,last+1).every(g=>g.last>=g.max))
       if(!w.won)assert.equal(w.goals[w.stage].last,undefined)
     }
     if(w.stage<2)assert.equal(w.beats,0)
   }
   assert(w.won,w.level.title)
   assert.equal(milestones.length,3)
   assert(milestones[2]-milestones[1]>=180)
   const result=w.snapshot()
   w.restore(start)
   while(!w.won&&!w.lost)w.step()
   assert.deepEqual(w.snapshot(),result)
   // A slight offset on a phone should still leave a functioning machine.
   for(const d of [-3,3]){
     const shifted=make(id)
     for(const [t,x,y,u=x,v=y] of plan)draw(shifted,[t,x+d,y+d,u+d,v+d])
     while(!shifted.won&&!shifted.lost)shifted.step()
     assert(shifted.won,w.level.title+' shifted by '+d)
   }
   // A design must be required, and probing a lone piece from a
   // working solution must not complete the relay by itself.
   for(const line of [null,...plan]){
     const probe=make(id)
     if(line)draw(probe,line)
     while(!probe.lost&&!probe.won)probe.step()
     assert(probe.lost&&!probe.won)
   }
   console.log('Pass',id,w.level.title,milestones)
 }
}
