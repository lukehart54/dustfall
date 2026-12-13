// Exercise the shipped UI, from the first spring to the final reward, with deterministic time.
const {chromium}=require('playwright')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const p=await browser.newPage({viewport:{width:1280,height:760}})
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e)})
 await p.addInitScript(seed=>{
   // The default seed makes Echo the final draft and exercises sampling over an altar.
   Math.random=()=>(seed-.5)/999999
   // Keep rendering deterministic between gestures. Advance with the single-step control.
   window.requestAnimationFrame=f=>{window.renderOnce=f}
 },Number(process.env.RUN_SEED||9))
 const shot=async n=>{await p.evaluate(()=>window.renderOnce(0));await p.screenshot({path:(process.env.TEMP||'/tmp')+'/play'+n+'.png'})}
 const wait=async (n=950,until='')=>p.evaluate(([n,until])=>{
   for(let i=0;i<n;i++){
     if(until&&document.querySelector('#goal').textContent.includes(until))break
     document.querySelector('#step').click()
   }
 },[n,until])
 const click=async s=>p.evaluate(s=>document.querySelector(s).click(),s)
 const label=id=>p.locator('#'+id).textContent({timeout:2000})
 async function stroke(k,x,y,u=x,v=y,r=2){
   await p.evaluate(([k,x,y,u,v,r])=>{
     const field=document.querySelector('#field'),b=field.getBoundingClientRect()
     const key=k=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k}))
     key(String(k))
     for(let j=0;j<5;j++)key('-')
     for(let j=1;j<r;j++)key('+')
     const send=(type,x,y)=>field.dispatchEvent(new PointerEvent(type,{pointerId:1,clientX:b.x+(x+.5)*b.width/400,clientY:b.y+(y+.5)*b.height/180,shiftKey:true}))
     field.setPointerCapture=()=>{}
     send('pointerdown',x,y);send('pointerup',u,v)
   },[k,x,y,u,v,r])
 }
 async function sand(x,y){await stroke(2,x,y,x,y-26,3);await wait(450)}
 async function fire(x,y){await stroke(4,x,y,x-1,y,3);await wait(180)}
 async function arrive(id){
   await p.waitForTimeout(880)
   console.log('Next',id,await label('modalTitle'))
   if(!id)return
   assert.match(await label('modalTitle'),/Choose (an element|a relic)/)
   if(id===3&&process.env.SHARDS){
     assert.equal(await p.locator('#redraw').isEnabled(),true)
     const relics=await p.locator('.boon').allTextContents()
     await shot('relics')
     await click('#redraw')
     assert.equal(await p.locator('#redraw').isEnabled(),false)
     assert((await p.locator('.boon').allTextContents()).every(r=>!relics.includes(r)))
     await p.reload()
     assert.equal(await p.locator('#redraw').isEnabled(),false)
   }
   if(id===11){
     const earned=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dustfall.1')))
     const reached=await earned()
     assert(reached.hp===5||reached.springHeal)
     await p.reload()
     assert.equal((await earned()).hp,reached.hp,'A reload must not award another heart')
   }
   await click('#choice0')
   if(process.env.GEARS&&id===3){
     await shot('Fork')
     await p.setViewportSize({width:390,height:844});await shot('ForkPhone')
     await p.setViewportSize({width:1280,height:760})
     await click('#path30');await click('#enterRoom');await stroke(1,200,59,85,122)
     await click('#lab');await click('#map')
     assert.match(await label('objLabel'),/Strokes 1/)
     await click('#brand')
     await click('#playShop');await click('[data-plan="30"]')
     assert.match(await label('objLabel'),/Strokes 0/)
     await click('#brand');await click('#playRun')
     await p.reload()
     assert.match(await label('objLabel'),/Strokes 1/)
     await click('#map');await click('#act0');await click('#act0')
     assert.match(await label('objLabel'),/Strokes 1/)
     await stroke(1,200,59,315,122)
     await click('#pause')
     await p.evaluate(()=>{for(let n=1;n<=65;n++)window.renderOnce(n*89)})
     await p.waitForSelector('#act1')
     assert.equal(await label('modalTitle'),'Gold blueprint')
     await click('#act1')
     assert.equal(await label('modalTitle'),'Choose an element')
     const run=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dustfall.1')))
     assert.equal((await run()).shards,2)
     await p.reload()
     assert.equal((await run()).shards,2)
     await click('#choice0');await click('#path31');await click('#enterRoom');await click('#map');await click('#act0')
     await click('#path5');await click('#enterRoom')
     assert.equal(await label('title'),'Twin Tributaries')
     assert.deepEqual((await run()).path,[0,2,30,5])
     assert.equal((await run()).shards,2)
     assert.equal(errors.length,0)
     console.log('Campaign workshop passed')
     return
   }
   await click('#path'+id);assert.equal(await label('enterRoom'),'Enter chamber');await click('#enterRoom')
   await click('#pause')
   console.log('Room',await label('title'))
   await shot(id)
 }
 try{
   await p.goto(url)
   await click('#playRun');await click('#enterRoom')
   await click('#pause')
   await stroke(1,140,97,266,129)
   await wait();await arrive(2)
   if(process.env.SHARDS){
     assert.equal(await label('contract'),'Boil by spark')
     await stroke(3,44,69,53,69);await stroke(5,46,65,51,65);await wait(20)
     assert.equal(await label('contract'),'Shard secured')
     await click('#undo')
     assert.equal(await label('contract'),'Boil by spark')
     await stroke(5,46,65,51,65);await wait(20)
   }
   await fire(199,85);await sand(210,87);await arrive(3)
   if(process.env.GEARS)return
   if(process.env.SHARDS){
     assert.equal(await p.locator('.spell').count(),1)
     await stroke('q',122,75,175,62)
     assert.equal(await p.textContent('.spell b'),'0')
     await click('#undo')
     assert.equal(await p.textContent('.spell b'),'1')
   }
   await stroke(1,125,100,226,133);await wait();await arrive(5)
   await stroke(1,100,81,163,127);await wait(520)
   await stroke(1,101,60,263,120,1);await wait();await arrive(8)
   await fire(153,79);await sand(144,87);await stroke(1,350,91,259,144)
   await wait();await arrive(9)
   await fire(151,70);await wait(520);await fire(247,117);await stroke(1,133,91,243,139)
   await wait();await arrive(11)
   await fire(172,76);await sand(148,88);await stroke(1,66,64,210,111);await stroke(1,221,104,221,122)
   await wait();await arrive(13)
   await stroke(7,124,82,140,82,3);await wait(20)
   if(await label('goal')==='Ignite oil in the basin')await fire(132,84)
   if(await label('goal')==='Print sand in the basin')await stroke(2,125,76,139,76,2)
   await wait(260)
   await fire(249,86);await sand(240,90)
   await stroke(1,57,65,189,83,1);await stroke(1,196,77,196,113)
   await wait(800,'Guide water')
   await stroke('e',57,65,189,83,5);await stroke('e',196,77,196,113,5)
   await stroke(1,304,64,133,104,1);await stroke(1,304,58,304,64)
   await wait();await arrive(0)
   assert.equal(await label('modalTitle'),'Dawn returns')
   await click('#act0')
   assert.equal(await p.locator('.stop.passed').count(),8)
   assert.equal(await p.locator('.traveled').count(),7)
   await click('#enterRoom')
   assert.equal(await label('modalTitle'),'Dawn returns')
   assert.equal(errors.length,0)
   await shot('end')
   console.log('Campaign passed')
 }catch(e){await shot('fail');console.error(e);process.exitCode=1}
 finally{await browser.close()}
}
run()
