const assert=require('node:assert/strict')
for(const name of ['engine','alchemy','powers','daily'])require('../'+name+'.js')
const D=globalThis.Dust
const {STONE,SPORE,SALT,SPARK,FROST,MIST,POLLEN,SAND,ECHO,EMBER,COPPER,BELT}=D
const basePaths={
 42:[[ECHO,98,81,126,81],['cast',110,102,251,62],[SAND,99,64,125,64],540,['sun',209,102],80,['cast',157,74,239,71],[D.ACID,162,58,184,58,2.55]],
 43:[['cast',98,117],80,[D.BOILER,254,148,335,148],[COPPER,255,147,255,105],130,['gate',95,97,289,101],240,[FROST,264,102,320,102]],
 44:[['wind',40,133,131,72],[SPARK,48,119,64,119],220,['cast',76,123,217,111],390,[SPORE,223,106,249,106],230,['sun',244,101]],
 36:[['cast',103,116,265,68],[SPARK,117,100,130,100],235,[SAND,117,101,134,101,2.55]],
 37:[['cast',203,115],54,[POLLEN,150,92,248,92],180,['cast',236,113]],
 38:[['cast',90,92,277,77],[FROST,83,90,98,90,2.55],200,[SALT,253,107,302,107]],
 39:[[SPORE,126,109,143,109],[MIST,116,114,151,114,2.55],750,['cast',153,144,273,65]],
 40:[[SPORE,115,112,154,112],210,['cast',144,99],360,[STONE,198,119,293,142]],
 41:[['cast',93,85,181,87],180,[BELT,255,123,340,123],[COPPER,234,117,254,98],420,[MIST,322,131,358,131]],
 21:[['cast',93,101,261,54],310,[SALT,239,82,298,82],150,[SPARK,283,85,293,85]],
 22:[['cast',126,117],65,[EMBER,104,105,150,105],200,[MIST,193,102,233,102,2.55]],
 23:[['cast',97,97,279,103],155,[MIST,88,101,105,101,2.55],130,[SAND,85,77,108,77,2.55]],
 24:[[STONE,50,84,107,119],210,[POLLEN,98,91,153,91,2.55],240,['cast',118,137,258,54]],
 25:[['cast',183,100],230,['cast',218,121],30,[SPORE,207,119,230,119]],
 26:[['cast',86,91,260,103],240,[SPORE,278,97,311,97,1],[FROST,278,100,311,100,1]],
 27:[[SALT,176,100,206,100],45,[SPARK,100,92],370,['cast',260,135,356,116],[MIST,255,137,295,137]],
 28:[['cast',159,109],190,[STONE,84,71,238,131,1],220,[FROST,222,105,287,105]],
 29:[[ECHO,64,70,88,70],['cast',76,91,273,104],[SAND,66,51,86,51],140,[MIST,263,112,284,112]]
}
const pathFor=l=>basePaths[l.id]
function solve(id,day,moves,verbose=false){
 const l=D.dailyRoom(id,day)
 const w=new D.World(l,l.kit,{},day*113+id)
 const X=x=>l.flipped?399-x-l.shift:x+l.shift
 const wait=(n=500,to=20)=>{while(n-->0&&!w.won&&w.stage<to)w.step()}
 let steps=0
 function cast(power,...args){
   args[0]=X(args[0]);if(args.length>2)args[2]=X(args[2])
   const error=w.cast(power==='cast'?l.power:power,...args)
   assert(!error,error+' in '+id);steps++
 }
 function line(t,x,y,u=x,v=y,r=1.55){
   const n=Math.max(1,Math.abs(x-u),Math.abs(y-v))
   for(let i=0;i<=n;i++)w.paint(X(Math.round(x+(u-x)*i/n)),Math.round(y+(v-y)*i/n),t,r)
   steps++
 }
 wait(185)
 assert(!w.stage)
 for(const action of moves||pathFor(l)){
   if(typeof action==='number')wait(action)
   else if(typeof action[0]==='string')cast(...action)
   else line(...action)
   if(verbose)console.log(w.time,action,w.goals.map(g=>g.n),w.casts.map(s=>s.infusion||s.kind),[...w.found])
 }
 wait(800)
 if(moves)return w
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
module.exports={pathFor,solve}
if(require.main===module){
const cycle=Array.from({length:216},(_,i)=>D.dailyRoute(i+20700))
assert.equal(new Set(cycle.map(r=>r.join())).size,216)
for(const [i,route] of cycle.entries())assert(route.every((id,j)=>id!==cycle[(i+1)%216][j]))
const ids=process.argv.length>2?process.argv.slice(2).map(Number):Array.from({length:18},(_,i)=>i<9?21+i:27+i)
for(const id of ids){
 const l=D.dailyRoom(id,20800)
 assert(l.par>=3&&l.goals.length>=2,l.title+' should require a chain of reactions')
 assert.equal(l.kit.length,7)
 assert(!solve(id,20800,[]).won)
}
if(process.env.CARDS){
 for(let n=0;n<Number(process.env.CARDS);n++){
   const day=Number(process.env.START||20800)+n
   for(const id of D.dailyRoute(day))solve(id,day)
 }
}else for(let n=0;n<Number(process.env.SEEDS||2);n++)for(const id of ids)solve(id,Number(process.env.START||20800)+n*11)
}
