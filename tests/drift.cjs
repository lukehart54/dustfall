// A full three-room card. Real pointer events, rewind, save/resume, replay and share.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../Dustfall.html')).href
async function play(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1280,height:740}})
 p.setDefaultTimeout(2800)
 await p.clock.setFixedTime(new Date(20805*86400000+4000))
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.error(e)})
 await p.addInitScript(()=>{
   window.requestAnimationFrame=f=>window.nextFrame=f
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}})
 })
 const click=s=>p.locator('#'+s).click()
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)document.getElementById('step').click()},n)
 const shot=async s=>{
   await p.evaluate(()=>window.nextFrame(0))
   await p.screenshot({path:(process.env.TEMP||'/tmp')+'/drift'+s+'.png'})
 }
 let mirror=true
 async function drag(x,y,u=x,v=y){
   const box=await p.locator('#field').boundingBox()
   const dx=await p.evaluate(()=>Dust.dailyRoom([21,25,29][Number(document.querySelector('#depth').textContent.match(/(\d) \/ 3/)?.[1])-1]||21,20805).shift)
   const move=(i,j)=>p.mouse.move(box.x+box.width*((mirror?399-i-dx:i+dx)+.5)/400,box.y+box.height*(j+.5)/180)
   await move(x,y);await p.mouse.down();await move(u,v);await p.mouse.up()
 }
 const key=k=>p.keyboard.press(String(k))
 const power=()=>click('powers button')
 const title=()=>p.textContent('#title')
 const stars=async()=>{await p.waitForSelector('#modal[open] .dayWin');assert.equal(await p.locator('.dayWin .lit').count(),3)}
 await p.goto(url)
 assert((await p.locator('#home').evaluate(el=>getComputedStyle(el).backgroundImage.startsWith('url'))))
 await click('playRun');await click('enterRoom');await click('pause');await drag(176,101,198,125)
 const remaining=await p.textContent('#stock2')
 await click('brand');await click('playDaily');await click('act1')
 assert.equal(await title(),'Updraft')
 await click('pause')
 await drag(93,101,261,54);await step(97);await shot('Wind')
 await click('undo')
 assert.equal(await p.textContent('.spell b'),'2')
 await power();await drag(93,101,261,54);await step(64)
 await click('map')
 assert.equal(await p.textContent('#stock2'),remaining)
 await click('daily');await click('act1')
 assert.equal(await p.textContent('.spell b'),'1')
 await step(246);await key(2);await drag(239,82,298,82);await step(150)
 await click('dailyHud')
 assert((await p.textContent('#inside')).includes('Carry a spark'))
 await click('act0')
 await key(3);await drag(283,85,293,85);await step(340);await stars();await click('act2')
 mirror=false
 assert.equal(await title(),'Cinder Bloom')
 await click('pause');await power();await drag(183,100);await step(230)
 await power();await drag(218,121);await step(30)
 await key(2);await drag(207,119,230,119);await step(350);await stars();await click('act2')
 mirror=true
 assert.equal(await title(),'Astral Foundry')
 await click('pause');await key(4);await drag(64,70,88,70);await power();await drag(76,91,273,104)
 await key(2);await drag(66,51,86,51);await step(140)
 await key(3);await drag(263,112,284,112);await step(420);await stars()
 await shot('Result')
 await click('act2')
 const result=await p.evaluate(()=>window.copied)
 assert.match(result,/🟩🟩🟩\n🟪🟪🟪\n🟧🟧🟧/)
 assert.match(result,/⭐ 9\/9 stars/)
 assert.doesNotMatch(result,/Eclipse/)
 await click('act1');await click('act0')
 assert.equal(await p.textContent('#stock2'),remaining)
 await p.reload();await click(await p.isVisible('#home')?'playDaily':'daily')
 assert.equal(await p.locator('.dailyChoice .lit').count(),9)
 assert((await p.textContent('#inside')).includes('1 day streak'))
 await click('close');if(!await p.isVisible('#home'))await click('brand')
 await shot('Menu')
 assert.deepEqual(errors,[])
 console.log('Daily Drift passed with nine stars')
 }finally{await b.close()}
}
play().catch(e=>{console.error(e);process.exitCode=1})
