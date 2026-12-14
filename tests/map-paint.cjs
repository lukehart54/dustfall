// Check the actual pixels on the phone screen, before any stop is tapped.
// Hit testing and a correctly painted canvas alone can miss an invisible layer.
const {webkit,chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.DUSTFALL_URL||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href
async function sweep(p,width,height){
 await p.setViewportSize({width,height})
 const view=p.locator('.mapViewport')
 const {step,end}=await view.evaluate(el=>({step:Math.floor(el.clientHeight*.65),end:el.scrollHeight-el.clientHeight}))
 assert(step>0)
 const seen=new Set()
 for(let y=0;y<end+step;y+=step){
   await view.evaluate(async(el,y)=>{
     el.scrollTop=y
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   },y)
   const png=await p.screenshot({scale:'css'})
   const results=await view.evaluate(async(el,encoded)=>{
     const image=new Image()
     image.src='data:image/png;base64,'+encoded
     await image.decode()
     const canvas=document.createElement('canvas')
     canvas.width=image.width;canvas.height=image.height
     const ctx=canvas.getContext('2d')
     ctx.drawImage(image,0,0)
     const visible=el.getBoundingClientRect(),results=[]
     for(const stop of el.querySelectorAll('.stop')){
       const b=stop.querySelector('.island canvas').getBoundingClientRect()
       if(b.top<visible.top||b.bottom>visible.bottom)continue
       // Every island has a little gold stone at the crown of its arch.
       const data=ctx.getImageData(Math.round(b.left+b.width/2)-4,Math.round(b.top),8,8).data
       let gold=0
       for(let i=0;i<data.length;i+=4){
         if(data[i]>230&&data[i+1]>215&&data[i+2]>155&&data[i+2]<213)gold++
       }
       results.push([stop.id,gold])
     }
     return results
   },png.toString('base64'))
   for(const [id,pixels] of results){
     assert(pixels>0,id+' missing before tap at '+width+'x'+height+', scroll '+y)
     seen.add(id)
   }
 }
 assert.equal(seen.size,26)
}
async function run(){
 const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({channel:'chrome',headless:true})
 try{
   const p=await browser.newPage({viewport:{width:390,height:664},hasTouch:true,isMobile:true})
   p.setDefaultNavigationTimeout(45000)
   await p.goto(url+'#map')
   await p.waitForSelector('.stop')
   await sweep(p,390,664)
   await sweep(p,844,390)
   await p.locator('#path2').tap()
   assert.equal(await p.locator('#path2').getAttribute('aria-pressed'),'true')
   await p.locator('#viewRoom').tap()
   await p.waitForSelector('.survey canvas')
   console.log('All 26 campaign islands visible before tap in both orientations. Room preview passed.')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
