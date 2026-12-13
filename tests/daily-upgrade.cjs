// Upgrade day. A saved win on the old layout stays banked. Old physics
// boards are never restored into new terrain. A changed layout can be replayed.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href+'#daily'
async function test(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
   for(const complete of [false,true]){
     const p=await b.newPage({viewport:{width:390,height:844}})
     const errors=[]
     p.on('pageerror',e=>errors.push(e))
     p.setDefaultTimeout(3500)
     await p.clock.setFixedTime(new Date(20800*86400000+5000))
     await p.addInitScript(complete=>{
       window.requestAnimationFrame=f=>{window.render=f}
       if(localStorage.getItem('migrated'))return
       const set=(key,value)=>localStorage.setItem('dustfall.1.'+key,JSON.stringify(value))
       const best=complete?[{stars:3,moves:1},{stars:3,moves:2},{stars:3,moves:4}]:[null,null,null]
       set('daily',{best,day:20800})
       set('driftBoard',{day:20800,id:22,s:{stage:0,goals:[{n:37,max:120,t:6,label:'Old layout'}],data:[]},tool:2,radius:1,isPaused:true,hinted:false})
       set('records',{best:4,seen:[],won:0,perfect:0,streak:5,lastDaily:complete?20800:20799})
       localStorage.setItem('migrated','1')
     },complete)
     const read=key=>p.evaluate(k=>JSON.parse(localStorage.getItem('dustfall.1.'+k)),key)
     const click=s=>p.locator('#'+s).click()
     await p.goto(url)
     if(complete){
       assert((await p.textContent('#inside')).includes('earned stars are safe'))
       assert.equal(await p.textContent('#act1'),'Replay Sunken Ember')
     }
     await click('act1')
     assert.equal(await p.textContent('#goal'),'Thaw the sunken ice')
     assert.equal(await p.textContent('#amount'),'0 / 54')
     if(!complete){
       assert.match(await p.textContent('#notice'),/New layout/)
       await click('hint');await click('act1');await click('reset');await click('undo')
       await click('dailyHud')
       assert.match(await p.textContent('#inside'),/Hint used/)
       await click('act0')
     }
     await click('brand')
     assert.equal((await read('records')).streak,5)
     assert.equal((await read('daily')).best.filter(Boolean).length,complete?3:0)
     await p.clock.setFixedTime(new Date(20801*86400000+5000))
     await click('playDaily')
     assert.equal((await read('daily')).day,20801)
     assert.equal((await read('daily')).best.filter(Boolean).length,0)
     if(complete)assert.equal(await p.locator('.week .won').count(),5)
     await click('act1')
     assert.equal(await p.textContent('#title'),'Snowmelt')
     assert.deepEqual(errors,[])
     await p.close()
   }
   console.log('Legacy Daily scores, changed terrain, hints and UTC rollover passed')
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
