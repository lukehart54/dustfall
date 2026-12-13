// Exercise the new shelves, discovery journal, trials and save migration.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
async function test(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:1366,height:800}})
 const errors=[]
 p.on('pageerror',e=>{console.log(e);errors.push(e)})
 await p.addInitScript(()=>{window.requestAnimationFrame=f=>{window.renderOnce=f}})
 await p.goto(pathToFileURL(path.resolve(__dirname,'../Dustfall.html')).href)
 const click=s=>p.locator(s).click({timeout:2200})
 const shot=async n=>{
   await p.evaluate(()=>window.renderOnce(0))
   await p.screenshot({path:(process.env.TEMP||'/tmp')+'/lab'+n+'.png'})
 }
 const wait=n=>p.evaluate(n=>{for(let i=0;i<n;i++)document.getElementById('step').click()},n)
 async function stroke(k,x,y,u=x,v=y){
   await p.keyboard.press(String(k))
   const b=await p.locator('#field').boundingBox()
   const move=(i,j)=>p.mouse.move(b.x+(i+.5)*b.width/400,b.y+(j+.5)*b.height/180)
   await move(x,y);await p.mouse.down();await move(u,v);await p.mouse.up()
 }
 await click('#playRun');await click('#enterRoom')
 await click('#pause');await stroke(1,137,123,157,125)
 const stock=await p.textContent('#stock2')
 await click('#lab');await click('#pause')
 const seen=new Set()
 for(const name of ['Basics','Sky','Garden','Forge','Machines','Arcana']){
   await click('[data-shelf="'+name+'"]')
   for(const button of await p.locator('#belt button').all()){
     const t=await button.getAttribute('data-tool')
     seen.add(t);await button.click()
   }
 }
 assert.equal(seen.size,42)
 await stroke(5,67,122);await stroke(6,189,122);await stroke(6,188,87);await stroke(7,276,88)
 await wait(5);await shot('Prism')
 await click('#codex');await click('#tab2')
 assert((await p.textContent('.fieldbook')).includes('1 / 27 discoveries'))
 await shot('Codex');await click('[data-mix="46"]');await wait(220);await shot('Skyseed');await click('#undo')
 await click('#trials');await shot('Choose')
 await click('#trial15');await shot('Garden')
 await click('#pause');await stroke(2,84,131,115,131);await wait(190)
 await stroke(3,281,130,307,130);await wait(157);await shot('Growth')
 await wait(1400)
 await p.waitForSelector('#act1',{timeout:1800})
 assert.equal(await p.textContent('#modalTitle'),'Hanging Gardens')
 await click('#act1');await click('#trial18');await click('#pause')
 await stroke(2,133,126);await stroke(2,132,80);await stroke(3,270,81);await wait(40);await shot('Sun')
 await wait(400);await p.waitForSelector('#act0',{timeout:1800})
 await click('#act0')
 assert.equal(await p.textContent('#stock2'),stock)
 await click('#lab');await click('[data-shelf="Garden"]')
 await p.setViewportSize({width:390,height:844});await shot('Phone')
 await p.setViewportSize({width:844,height:390});await shot('Landscape')
 await click('#map')
 await p.addInitScript(()=>{
   const s=JSON.parse(localStorage['dustfall.1']);s.phase='seal';s.depth=2;s.pulses=[{t:4,index:1}]
   localStorage['dustfall.1']=JSON.stringify(s)
 })
 await p.reload()
 assert.equal(await p.textContent('#modalTitle'),'Choose an element')
 assert.equal(await p.locator('[data-cell]').count(),0)
 assert.equal(errors.length,0)
 console.log('Lab, journal, trials and legacy saves passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
