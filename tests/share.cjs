// Exercise both ways to copy without touching the system clipboard.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const url=process.env.DUSTFALL_URL||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href
async function test(){
 const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({channel:'chrome',headless:true})
 try{
   const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
   p.setDefaultTimeout(5000)
   p.setDefaultNavigationTimeout(45000)
   await p.clock.setFixedTime(new Date(20801*86400000+5000))
   await p.addInitScript(()=>{
     const key='dustfall.1.daily'
     if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({day:20801,best:[
       {stars:1,moves:5,revision:1},{stars:2,moves:4,revision:1},{stars:2,moves:5,revision:1}
     ]}))
     Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.copied=value}}})
   })
   await p.goto(url+'#daily')
   // WebKit needs the prefixed selection rule on gameplay and menus.
   for(const selector of ['body','#field','#goal','#modalTitle']){
     assert.equal(await p.locator(selector).evaluate(el=>getComputedStyle(el).webkitUserSelect),'none',selector)
   }
   await p.locator('#modalTitle').dblclick()
   assert.equal(await p.evaluate(()=>String(getSelection())),'')
   const button=p.getByRole('button',{name:'Share result',exact:true})
   await button.tap()
   const expected=[
     'Dustfall · Daily Drift · 2026-12-14',
     '🟩⬛⬛','🟪⬛🟪','🟧🟧⬛',
     'Solved · Par · No hints',
     '⭐ 5/9 stars · 14 strokes',
     'https://lukehart54.github.io/dustfall/#daily'
   ].join('\n')
   assert.equal(await p.evaluate(()=>window.copied),expected)
   const copied=p.getByRole('button',{name:'Copied!',exact:true})
   await p.evaluate(()=>navigator.clipboard.writeText=async()=>{throw new Error('Clipboard unavailable')})
   await copied.tap()
   const field=p.getByLabel('Daily Drift result')
   assert.equal(await field.evaluate(el=>getComputedStyle(el).webkitUserSelect),'text')
   assert.equal(await field.inputValue(),expected)
   assert.equal(await field.evaluate(el=>el.value.slice(el.selectionStart,el.selectionEnd)),expected)
   await p.evaluate(()=>{
     const key='dustfall.1.daily',daily=JSON.parse(localStorage.getItem(key))
     daily.best[1].legacy=true
     localStorage.setItem(key,JSON.stringify(daily))
   })
   await p.reload()
   await button.tap()
   const old=await p.evaluate(()=>window.copied)
   assert.match(old,/🟩⬛⬛\n🟪🟪⬛\n🟧🟧⬛\n⭐ 5\/9 stars · Includes a previous layout/)
   assert.doesNotMatch(old,/Par|strokes/)
   console.log('Daily Drift emoji grid, selection fallback and legacy results passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
