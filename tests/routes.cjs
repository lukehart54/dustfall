// Play through each route using the same strokes, quantities and ticks as the UI.
require('../engine.js')
require('../alchemy.js')
require('../chambers.js')
const D=globalThis.Dust
const {STONE,SAND,WATER,FIRE}=D
function solve(id,seed=1,rare=D.OIL){
 const inv=[...D.base,rare,D.rares[(D.rares.indexOf(rare)+1)%D.rares.length],D.rares[(D.rares.indexOf(rare)+2)%D.rares.length]]
 const w=new D.World(D.chamber(id,inv),inv,{},seed)
 const wait=(ticks=780,toStage=8)=>{for(let k=0;k<ticks&&!w.lost&&!w.won&&w.stage<toStage;k++)w.step()}
 const line=(x,y,u,v,r=1.5,t=STONE)=>{
  const n=Math.max(1,Math.abs(x-u),Math.abs(y-v))
  for(let k=0;k<=n;k++)w.paint(Math.round(x+(u-x)*k/n),Math.round(y+(v-y)*k/n),t,r)
 }
 const offer=(x,y,t,r=3)=>w.paint(x,y,t,r)
 const flame=(x,y)=>{offer(x,y,FIRE);wait(180)}
 const sand=(x,y)=>{line(x,y,x,y-21,3,SAND);wait(500,w.stage+1)}
 const key=()=>{
   const g=w.goals[w.stage]
   line(g.x-8,g.y-6,g.x+8,g.y-6,2.55,g.reagent)
   if(g.reagent===D.OIL){wait(20);offer(g.x,g.y-4,FIRE)}
   if(g.reagent===D.ECHO)line(g.x-8,g.y-12,g.x+8,g.y-12,1.55,SAND)
   wait(210,w.stage+1)
 }
 const erase=()=>{for(let y=0;y<D.H;y+=4)line(0,y,399,y,3,0)}
 wait(225)
 switch(id){
 case 0:line(140,97,266,129);break
 case 1:flame(247,119);flame(137,62);line(147,96,243,136);break
 case 2:flame(199,85);sand(210,87);break
 case 3:line(125,100,226,133);break
 case 4:sand(111,64);line(258,136,258,110,1.5,FIRE);wait(80);line(260,136,260,115,1.5,FIRE);line(163,80,251,130);break
 case 5:line(100,81,163,127);wait(500,1);line(101,60,263,120,1);break
 case 6:key();wait(160);line(138,108,238,133);break
 case 7:line(70,90,110,130);wait(650,1);line(69,76,245,116);break
 case 8:flame(153,79);sand(144,87);line(350,91,259,144);break
 case 9:flame(151,70);wait(520,1);flame(247,117);line(133,91,243,139);break
 case 10:key();line(75,69,300,98,1);line(305,86,305,101);break
 case 11:flame(172,76);sand(148,88);line(66,64,210,111);line(221,104,221,122);break
 case 12:key();flame(248,91);sand(237,85);line(70,63,311,118,1);break
 case 13:key();flame(249,86);sand(240,90);line(57,65,189,83,1);line(196,77,196,113);wait(800,3);erase();line(304,64,133,104,1);line(304,58,304,64);break
 }
 wait(1050)
 if(!w.won||w.lost){
  console.log('FAIL',id,seed,rare,w.stage,w.time,w.goals.map(g=>g.n),w.danger.map(g=>g.n),w.stock)
  if(process.env.MAP)for(let y=24;y<180;y+=4){
    let out=''
    for(let x=0;x<400;x+=3){
      let v=0
      for(let u=0;u<3;u++)for(let j=0;j<4;j++)v=Math.max(v,w.a[(y+j)*400+x+u])
      out+=' #=s~f*wIG!cgOFApvML'[v]
    }
    console.log(y+out)
  }
  process.exitCode=1
 }else console.log('Pass',id,seed,rare,w.time)
}
for(let seed=1;seed<=Number(process.env.SEEDS||1);seed++)for(const id of process.argv.length>2?process.argv.slice(2).map(Number):D.path.flat().filter(i=>!D.trials.includes(i)))solve(id,seed,D.rares[(seed-1)%D.rares.length])
