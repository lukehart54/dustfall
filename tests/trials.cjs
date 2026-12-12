// Each trial is played from a clean board with its exact seven-tool budget.
require('../engine.js')
require('../alchemy.js')
require('../chambers.js')
const D=globalThis.Dust
const {MIST,SPORE,SALT,COPPER,SPARK,ECHO,SAND,FIRE,MIRROR,PRISM,IRON,MAGNET}=D
function trial(id,seed){
 const level=D.chamber(id),w=new D.World(level,level.kit,{},seed)
 const wait=(n=350,until=10)=>{while(n-->0&&w.stage<until&&!w.won)w.step()}
 const line=(t,x,y,u=x,v=y,r=1.55)=>{
   const n=Math.max(Math.abs(x-u),Math.abs(y-v),1)
   for(let k=0;k<=n;k++)w.paint(Math.round(x+(u-x)*k/n),Math.round(y+(v-y)*k/n),t,r)
 }
 wait(200)
 if(w.stage!==0)throw Error('Trial progressed without input')
 switch(id){
   case 15:
     line(MIST,84,131,115,131);wait(190)
     line(SPORE,281,130,307,130);wait(1200)
     break
   case 16:
     line(SALT,127,92,154,92);wait(50)
     line(SPARK,66,88);wait(350)
     line(COPPER,87,132,110,132)
     for(let k=0;k<6;k++){line(SPARK,123,126);wait(230)}
     break
   case 17:
     line(ECHO,95,92,113,92);line(SAND,104,83);wait(240)
     line(ECHO,256,117,270,117);line(SAND,263,111);wait(175)
     line(MIST,252,134,274,134);wait(10);line(MIST,249,138,280,138);wait(240)
     line(FIRE,281,122);line(MIST,284,122);wait(240)
     break
   case 18:
     line(MIRROR,133,126);line(MIRROR,132,80);line(PRISM,270,81);wait(440)
     break
   case 19:
     line(MAGNET,109,59);line(IRON,94,110,124,110);wait(120)
     line(MAGNET,240,89);wait(120)
     line(SPARK,163,110);wait(500)
     break
   case 20:
     line(FIRE,75,80);line(MIST,78,80);wait(250)
     line(SALT,246,63,270,63);wait(50)
     line(MIRROR,178,127);line(MIRROR,177,80);wait(430)
     line(MIST,302,141,341,141);wait(180)
     line(MIST,302,143,341,143);wait(220)
     line(MIRROR,177,109);wait(1300)
     break
 }
 if(!w.won){
   console.log('FAIL',id,seed,w.stage,w.goals.map(g=>g.n),w.stock,w.beams,[...w.found]);process.exitCode=1
   if(process.env.MAP){
     const [x,y,u,v]=process.env.MAP.split(',').map(Number)
     for(let j=y;j<v;j++)console.log(j,Array.from(w.a.slice(j*400+x,j*400+u),t=>' #=s~f*wIG!cgOFApvMLsbS^dCgz+wmix:ENR/PnY.txah'[t]).join(''))
   }
 }else console.log('Pass',id,seed,w.time)
}
for(let seed=1;seed<=Number(process.env.SEEDS||1);seed++)
 for(const id of process.argv.length>2?process.argv.slice(2).map(Number):D.trials)trial(id,seed)
