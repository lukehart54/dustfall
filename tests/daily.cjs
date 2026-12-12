const assert=require('node:assert/strict')
for(const name of ['engine','alchemy','powers','daily'])require('../'+name+'.js')
const D=globalThis.Dust
const {STONE,SPORE,SALT,SPARK,FROST,MIST,POLLEN,SAND,ECHO}=D
function solve(id,day){
 const l=D.dailyRoom(id,day)
 const w=new D.World(l,l.kit,{},day*113+id)
 const X=x=>l.flipped?399-x-l.shift:x+l.shift
 const wait=(n=500,to=20)=>{while(n-->0&&!w.won&&w.stage<to)w.step()}
 let steps=0
 function cast(...args){
   args[0]=X(args[0]);if(args.length>2)args[2]=X(args[2])
   const error=w.cast(l.power,...args)
   assert(!error,error+' in '+id);steps++
 }
 function line(t,x,y,u=x,v=y,r=1.55){
   const n=Math.max(1,Math.abs(x-u),Math.abs(y-v))
   for(let i=0;i<=n;i++)w.paint(X(Math.round(x+(u-x)*i/n)),Math.round(y+(v-y)*i/n),t,r)
   steps++
 }
 wait(185)
 assert(!w.stage)
 switch(id){
 case 21:cast(93,101,251,53);break
 case 22:cast(208,115);break
 case 23:cast(97,97,279,103);break
 case 24:line(POLLEN,98,91,153,91,2.55);wait(240);cast(118,137,258,54);break
 case 25:cast(183,100);wait(230);cast(218,121);wait(30);line(SPORE,207,119,230,119);break
 case 26:cast(86,91,278,103);wait(240);line(SPORE,264,104,288,104);break
 case 27:line(SALT,176,100,206,100);wait(45);line(SPARK,100,92);wait(370);cast(260,135,356,116);line(MIST,255,137,295,137);break
 case 28:cast(159,109);wait(190);line(STONE,84,71,238,131,1);wait(220);line(FROST,222,105,287,105);break
 case 29:line(ECHO,64,70,88,70);cast(76,91,273,104);line(SAND,66,51,86,51);wait(140);line(MIST,263,112,284,112);break
 }
 wait(800)
 if(!w.won||steps>l.par){
   console.log('FAIL',id,day,l.flipped,steps,w.goals.map(g=>g.n),[...w.found])
   if(process.env.MAP)for(let j=20;j<180;j+=3){
     let row=''
     for(let i=0;i<397;i+=3){
       let b=0;for(let x=i;x<i+3;x++)for(let y=j;y<j+3;y++)b=Math.max(b,w.a[X(x)+y*400])
       row+=' #=s~f*wIG!cgOFApvMLsbS^dCgz+wmix:ENR/PnY.txah'[b]
     }
     console.log(j,row)
   }
   process.exitCode=1
 }else console.log('Pass',id,day,l.flipped,steps,w.time)
}
const cycle=Array.from({length:27},(_,i)=>D.dailyRoute(i+20700))
assert.equal(new Set(cycle.map(r=>r.join())).size,27)
for(const [i,route] of cycle.entries())assert(route.every((id,j)=>id!==cycle[(i+1)%27][j]))
const ids=process.argv.length>2?process.argv.slice(2).map(Number):Array.from({length:9},(_,i)=>21+i)
for(let n=0;n<Number(process.env.SEEDS||2);n++)for(const id of ids)solve(id,Number(process.env.START||20800)+n*11)
