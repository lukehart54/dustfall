const assert=require('node:assert/strict')
for(const name of ['engine','alchemy','workshop'])require('../'+name+'.js')
const D=globalThis.Dust
const {WATER,SAND,PLATE,COPPER,BOILER,SLUICE,LIFT,BELT,RETURN,STONE,MIRROR}=D
const solutions=[
 [[STONE,200,59,85,122],[STONE,200,59,315,122]],
 [[BELT,116,65,191,65],[BELT,277,100,325,100],[RETURN,264,123,74,123]],
 [[COPPER,151,82,245,89],[STONE,125,99,67,130],[BELT,251,120,335,120]],
 [[MIRROR,93,125,93,134],[MIRROR,93,100,93,110],[COPPER,254,106,274,118],[BOILER,269,117,307,117],[STONE,201,79,153,93],[STONE,201,79,282,103]],
 [[LIFT,291,154],[BELT,190,120,284,120],[RETURN,197,99,94,99]],
 [[RETURN,199,85,82,85],[PLATE,202,85,209,85],[COPPER,202,88,227,128],[BOILER,226,125,260,125],
 [COPPER,226,127,265,142],[COPPER,265,142,264,158],[COPPER,264,158,295,158],[COPPER,295,158,296,143],[COPPER,332,142,349,142],[LIFT,347,140],[BELT,290,126,341,126]]
]
function draw(w,[t,x,y,u=x,v=y],size=1){
 assert(D.buildPiece(w,[t,size,x,y,u,v]),'Failed to draw '+[t,size,x,y,u,v])
}
const make=id=>{const l=D.workshop(id);return new D.World(l,l.kit,{},137+id)}
function solve(id,strokes,verbose){
 const w=make(id)
 for(const line of strokes)draw(w,line)
 const snap=w.snapshot()
 while(!w.won&&!w.lost){
   w.step()
   if(verbose&&w.time%60===0)console.log(w.time,...w.goals.map(g=>g.last),'|',...w.level.kit.map(t=>w.a.reduce((n,a,i)=>n+(a===t&&w.life[i]?1:0),0)))
 }
 return {w,snap}
}
function rebuild(w){
 const empty=make(w.level.id)
 for(const line of w.plan)D.buildPiece(empty,line)
 return empty
}
module.exports={make,draw,solve,solutions}
if(require.main===module){
 const left=make(30)
 draw(left,solutions[0][0])
 for(let j=0;j<left.level.limit;j++)left.step()
 assert(left.lost&&!left.won)
 const w=make(32),stock={...w.stock}
 assert(!D.buildPiece(w,[0,2,127,77,127,77]))
 draw(w,[COPPER,145,125,191,125]);draw(w,[0,145,125,191,125])
 assert.deepEqual(w.stock,stock)
 assert.deepEqual(w.a,w.fixed)
 assert(!D.buildPiece(w,[LIFT,0,145,125,191,125]))
 for(const k of ['','AAAA','AAAAAAAAAAAAA','name=42','xxxx'.repeat(500)])assert.equal(D.readBlueprint(k),null)
 const beats=make(30)
 for(let n=1;n<=6;n++){
   for(const g of beats.goals)beats.rect(g.x,g.y-9,5,6,n===3&&g===beats.goals[0]?0:WATER)
   beats.time=60*n;beats.checkMachine()
   assert.equal(beats.won,n===6)
 }
 const test=make(32)
 assert.deepEqual(D.connections(test).missing,['Sluice'])
 draw(test,solutions[2][0])
 assert.deepEqual(D.connections(test).missing,[])
 for(const offset of [-2,-1,1,2]){
   const steps=solutions[1].map(([t,x,y,u,v])=>[t,x,y+offset,u,v-offset])
   assert(solve(31,steps).w.won,'Conveyor and portal alignment '+offset)
 }
 const pick=process.argv.slice(2).map(Number)
 for(const [i,steps] of solutions.entries()){
   const id=30+i
   if(pick.length&&!pick.includes(id))continue
   const {w,snap}=solve(id,steps,pick.length)
   console.log(w.won?'Pass':'Fail',id,w.level.title,w.time,w.goals.map(g=>g.best),w.stock)
   if(!w.won){process.exitCode=1;continue}
   assert(w.moves<=w.level.par)
   const result=w.snapshot()
   assert.deepEqual(D.connections(rebuild(w)).missing,[])
   const code=D.blueprint(id,w.plan),data=D.readBlueprint(code)
   assert.deepEqual(data,{id,plan:w.plan})
   const replay=make(id)
   for(const line of data.plan)assert(D.buildPiece(replay,line))
   assert.deepEqual(replay.snapshot(),snap)
   const empty=make(id)
   for(let j=0;j<empty.level.limit;j++)empty.step()
   assert(empty.lost&&!empty.won,'Every chamber needs a player design')
   w.restore(snap)
   while(!w.won&&!w.lost)w.step()
   assert.deepEqual(w.snapshot(),result)
 }
}
