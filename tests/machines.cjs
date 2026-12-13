// Play each design with normal pointer gestures in the standalone game.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {solutions}=require('./workshop.cjs')
const D=globalThis.Dust
const url=pathToFileURL(path.resolve(__dirname,'../Dustfall.html')).href
async function test(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
   const p=await browser.newPage({viewport:{width:1320,height:800}})
   const errors=[]
   p.on('pageerror',e=>{errors.push(e);console.error(e)})
   p.setDefaultTimeout(3300)
   await p.addInitScript(()=>{
     window.requestAnimationFrame=f=>{window.render=f}
     window.now=0
     Object.defineProperty(navigator,'clipboard',{value:{writeText:s=>{window.copied=s}}})
   })
   const click=s=>p.locator(s).click()
   const advance=async (n=1)=>p.evaluate(n=>{for(let j=0;j<n;j++)window.render(window.now+=85)},n)
   const shot=async s=>{await advance();await p.screenshot({path:path.join(process.env.TEMP||'/tmp','machine'+s+'.png')})}
   const storage=k=>p.evaluate(k=>JSON.parse(localStorage.getItem('dustfall.1'+k)),k)
   const stroke=async ([t,x,y,u=x,v=y])=>{
     await click('[data-tool="'+t+'"]')
     const box=await p.locator('#field').boundingBox()
     const move=(x,y)=>p.mouse.move(box.x+(x+.5)*box.width/400,box.y+(y+.5)*box.height/180)
     await move(x,y);await p.mouse.down();await move(u,v);await p.mouse.up()
   }
   await p.goto(url);await click('#playRun');await click('#enterRoom');await click('#pause')
   await stroke([D.STONE,137,123,166,113]);await click('#brand')
   const board=await storage('.board')
   await click('#playShop');await click('#act1')
   await shot('Start');await stroke(solutions[0][0]);await click('#pause')
   await advance(28)
   await stroke(solutions[0][1])
   await click('#pause')
   assert.match(await p.textContent('#objLabel'),/Strokes 1/)
   await click('#undo')
   assert.equal(await p.textContent('#stock2'),'1330')
   await stroke(solutions[0][0]);await click('#speed');await click('#speed')
   await click('#pause');await advance(65)
   await p.waitForSelector('#act0')
   assert.equal(await p.textContent('#modalTitle'),'Flow interrupted')
   await click('#act0');await click('#reset');await click('#undo')
   await click('#lab');await click('#map')
   assert.match(await p.textContent('#objLabel'),/Strokes 1/)
   await click('#brand');await p.goto(url+'#workshop');await click('[data-plan="30"]')
   assert.match(await p.textContent('#objLabel'),/Strokes 1/)
   let shared
   for(const [i,steps] of solutions.entries()){
     const id=i+30
     assert.equal(await p.textContent('#title'),D.plans[i][0])
     for(const line of steps.slice(i?0:1))await stroke(line)
     await shot('Plan'+id)
     assert.match(await p.textContent('#objLabel'),new RegExp('Strokes '+steps.length+' '))
     await click('#speed');await click('#speed');await click('#pause')
     await advance(id===35?21:10)
     await shot('Test'+id)
     await advance(53)
     await p.waitForSelector('#act1')
     assert.equal(await p.textContent('#modalTitle'),'Gold blueprint')
     await click('#act1')
     const hash=await p.evaluate(()=>new URL(window.copied).hash)
     assert.deepEqual(D.readBlueprint(hash.slice(11)).plan,(await storage('.records')).workshop[id])
     if(id===31)shared=hash
     console.log('Pass',id,D.plans[i][0])
     await click('#act2')
   }
   await click('#act0')
   assert.deepEqual((await storage('.board')).s.data,board.s.data)
   const first=await storage('.workshop.31')
   await p.goto(url+shared);await click('#act1');await advance(65)
   await p.waitForSelector('#act0')
   assert.equal(await p.textContent('#modalTitle'),'Gold blueprint')
   await click('#act0');await click('#reset');await click('#brand')
   assert.deepEqual(await storage('.workshop.31'),first)
   // A shared link still works between campaign rooms. Returning to the
   // descent must reopen the pending reward instead of advancing past it.
   await p.addInitScript(()=>{
     const current=JSON.parse(localStorage.getItem('dustfall.1'))
     current.phase='reward'
     localStorage.setItem('dustfall.1',JSON.stringify(current))
   })
   await p.reload()
   assert.equal(await p.textContent('#modalTitle'),'The Crossing')
   await click('#act1');await click('#pause');await click('#map');await click('#act0')
   assert.equal(await p.textContent('#modalTitle'),'Choose an element')
   assert.equal((await storage('')).depth,0)
   assert.deepEqual(errors,[])
   console.log('Revisions, campaign return, saved designs and shared replay passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
