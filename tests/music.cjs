// Render the entire score at audio rate, then check the shipped transport
// with a live Web Audio analyser. No system audio device is required.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.DUSTFALL_URL||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../Dustfall.html')).href
async function check(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
   const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e))
   p.setDefaultTimeout(5500)
   await p.addInitScript(()=>{
     const connect=AudioNode.prototype.connect
     AudioNode.prototype.connect=function(dest,...rest){
       if(dest===this.context.destination&&this.context instanceof AudioContext){
         window.mixProbe??=this.context.createAnalyser()
         connect.call(this,window.mixProbe)
       }
       return connect.call(this,dest,...rest)
     }
     if(!localStorage.getItem('dustfall.1.prefs'))localStorage.setItem('dustfall.1.prefs',JSON.stringify({sound:false,motion:false}))
   })
   await p.goto(url+'#music')
   await p.waitForSelector('#musicVolume')
   const click=id=>p.locator('#'+id).tap()
   const prefs=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dustfall.1.prefs')))
   const rms=()=>p.evaluate(()=>{
     if(!window.mixProbe)return 0
     const samples=new Float32Array(mixProbe.fftSize)
     mixProbe.getFloatTimeDomainData(samples)
     return Math.sqrt(samples.reduce((a,v)=>a+v*v,0)/samples.length)
   })
   assert.match(await p.textContent('#musicStatus'),/muted/)
   assert.equal(await rms(),0)
   await click('mixMute')
   await p.waitForTimeout(850)
   assert(await rms()>.0003,'Expected audible music after user gesture')
   await click('mixMute')
   await p.waitForTimeout(650)
   assert(await rms()<.0001,'Mute must silence the reverb as well')
   await p.locator('[data-song="4"]').tap()
   await p.locator('#musicVolume').evaluate(el=>{el.value=41;el.dispatchEvent(new Event('input'))})
   assert.equal((await prefs()).music,41)
   assert.equal((await prefs()).track,4)
   await p.reload()
   assert.match(await p.textContent('#trackName'),/Pocketful/)
   assert.equal(await p.textContent('#volReadout'),'41%')
   await click('autoSong')
   assert.equal((await prefs()).track,null)
   await click('act0');await click('playShop');await click('act1')
   await click('settings');await click('sound');await click('musicBox')
   assert.match(await p.textContent('#trackName'),/Waterwheel/)
   assert.equal((await prefs()).effects,false)
   await p.waitForTimeout(450)
   assert(await rms()>.0003)
   await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
   await p.waitForTimeout(650)
   assert(await rms()<.0001)
   await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')))
   await p.waitForTimeout(700)
   assert(await rms()>.0003)
   console.log('Pass live audio, migration, volume, selection, regions, hiding and resume')
   if(!process.env.DUSTFALL_URL){
     let seconds=0
     for(let i=0;i<5;i++){
       const measure=await p.evaluate(async i=>{
         const s=Dust.performanceFor(Dust.songs[i]),rate=24000
         const ctx=new OfflineAudioContext(2,Math.ceil(rate*s.duration),rate)
         const band=new Dust.Ensemble(ctx,ctx.destination)
         for(const event of s.events)band.play(band.bus,event,event.time)
         const sound=await ctx.startRendering()
         let peak=0,energy=0
         for(let k=0;k<2;k++){
           const channel=sound.getChannelData(k)
           for(const x of channel){peak=Math.max(Math.abs(x),peak);energy+=x*x}
         }
         return {title:s.title,duration:s.duration,rms:Math.sqrt(energy/(sound.length*2)),peak}
       },i)
       assert(measure.peak<.93&&measure.rms>.022&&measure.rms<.12,JSON.stringify(measure))
       seconds+=measure.duration
       console.log('Pass',measure.title,measure.duration.toFixed(1),'s, peak',measure.peak.toFixed(3),'RMS',measure.rms.toFixed(3))
     }
     assert(seconds>=480)
   }
   assert.deepEqual(errors,[])
 }finally{await b.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
