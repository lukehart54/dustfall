// Emulate touch drags in both orientations. Real hardware is still useful
// for judging frame pacing, finger occlusion and browser chrome.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const {solutions}=require('./workshop.cjs')
async function play(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
   const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2})
   p.setDefaultTimeout(6000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e))
   const session=await p.context().newCDPSession(p)
   const tap=s=>p.locator(s).tap()
   const stroke=async([t,x,y,u,v])=>{
     await tap('[data-tool="'+t+'"]')
     assert.equal(await p.locator('#belt .picked').getAttribute('data-tool'),String(t))
     const box=await p.locator('#field').boundingBox()
     const send=(type,i,j)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:box.x+box.width*(i+.5)/400,y:box.y+box.height*(j+.5)/180}]})
     await send('touchStart',x,y)
     await send('touchMove',u,v)
     await send('touchEnd')
   }
   await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await tap('#playShop');await tap('#act1')
   await stroke(solutions[0][0]);await stroke(solutions[0][1])
   await tap('#speed');await tap('#speed');await tap('#pause')
   assert.equal(await p.textContent('#speed'),'4×')
   await p.waitForSelector('#act2')
   assert.equal(await p.textContent('#modalTitle'),'Gold blueprint')
   await tap('#act2')
   await p.setViewportSize({width:844,height:390})
   for(const line of solutions[1])await stroke(line)
   await tap('#speed');await tap('#speed');await tap('#pause')
   assert.equal(await p.textContent('#speed'),'4×')
   await p.waitForSelector('#act2')
   assert.equal(await p.textContent('#modalTitle'),'Gold blueprint')
   await tap('#act0');await tap('#lab')
   await p.setViewportSize({width:360,height:740})
   await tap('[data-shelf="Machines"]');await tap('[data-tool="54"]')
   assert.match(await p.textContent('#objLabel'),/West belt/)
   assert.equal(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),true)
   assert.deepEqual(errors,[])
   console.log('Touch gestures, portrait, landscape and Machines shelf passed')
 }finally{await b.close()}
}
play().catch(e=>{console.error(e);process.exitCode=1})
