// Six dates cover the complete pool without repeating a single layout.
// Keep time stationary between physical gestures. Advance with the normal
// single-step control so the browser and simulator follow identical paths.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathFor}=require('./daily.cjs')
require('../workshop.js')
const D=globalThis.Dust
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href
const dates=[20800,20802,20806,20819,20823,20831]
assert.equal(new Set(dates.flatMap(D.dailyRoute)).size,18)
async function card(b,day,touch=false){
 const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1366,height:794},isMobile:touch,hasTouch:touch})
 try{
   p.setDefaultTimeout(4500)
   const errors=[]
   p.on('pageerror',e=>{errors.push(e);console.error(e)})
   await p.clock.setFixedTime(new Date(day*86400000+5000))
   await p.addInitScript(()=>window.requestAnimationFrame=f=>{window.render=f})
   await p.goto(url+'#daily')
   const click=s=>touch?p.locator(s).tap():p.locator(s).click()
   const step=n=>p.evaluate(n=>{
     const button=document.getElementById('step')
     for(let i=0;i<n;i++)button.click()
     window.render(0)
   },n)
   const shot=s=>p.screenshot({path:require('node:path').join(process.env.TEMP||'/tmp','card'+s+'.png')})
   const session=touch?await p.context().newCDPSession(p):null
   const drag=async(l,x,y,u=x,v=y)=>{
     const box=await p.locator('#field').boundingBox()
     const pos=(x,y)=>[box.x+((l.flipped?399-x-l.shift:x+l.shift)+.5)*box.width/400,box.y+(y+.5)*box.height/180]
     if(!touch){
       await p.mouse.move(...pos(x,y));await p.mouse.down();await p.mouse.move(...pos(u,v));await p.mouse.up()
     }else{
       const send=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
       await send('touchStart',...pos(x,y))
       if(x!==u||y!==v)await send('touchMove',...pos(u,v))
       await send('touchEnd')
     }
   }
   await click('#act1')
   for(const [j,id] of D.dailyRoute(day).entries()){
     const l=D.dailyRoom(id,day)
     await p.waitForFunction(t=>document.getElementById('title').textContent===t,l.title,{polling:75}).catch(async e=>{
       await shot('Stuck'+id);throw e
     })
     assert.equal(await p.textContent('#title'),l.title)
     assert.equal(await p.locator('.recipeTrail .here').count(),1)
     await click('#pause')
     let size=1
     for(const a of pathFor(l)){
       if(typeof a==='number'){await step(a);continue}
       const [t,x,y,u,v,r=1.55]=a
       if(typeof t==='string'){
         const k=t==='cast'?l.power:t
         const btn='[data-power="'+k+'"]'
         if(await p.getAttribute(btn,'aria-pressed')!=='true')await click(btn)
       }else{
         await click('[data-tool="'+t+'"]')
         while(D.sizes[size]<r){await click('#larger');size++}
         while(D.sizes[size]>r){await click('#smaller');size--}
       }
       await drag(l,x,y,u,v)
       if(id===22&&t===D.MIST){await step(57);await shot(touch?'TouchBird':'Bird')}
     }
     await step(800)
     if(!await p.locator('#goal').evaluate(el=>el.textContent==='Chamber complete')){
       await shot('Error'+id)
       throw Error('Unfinished '+l.title+' · '+await p.textContent('#goal')+' · '+await p.textContent('#amount')+' · '+await p.textContent('#dailyHud'))
     }
     await p.waitForSelector('#modal[open] .dayWin')
     assert.equal(await p.locator('.dayWin .lit').count(),3)
     console.log('Pass',day,id,l.title,touch?'touch':'mouse')
     if(j<2)await click('#act2')
   }
   await click('#act1')
   await p.waitForSelector('#modal[open] .dailyChoice')
   assert.equal(await p.locator('.dailyChoice .lit').count(),9)
   assert.equal(await p.locator('.week .today.won').count(),1)
   assert.deepEqual(errors,[])
   if(day===20800)await shot(touch?'TouchStars':'Stars')
 }finally{await p.close()}
}
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
   const only=process.argv.slice(2).map(Number)
   for(const day of only.length?only:dates)await card(b,day,!!process.env.TOUCH)
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
