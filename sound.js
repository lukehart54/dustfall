/* Small Web Audio sampler. The strings, keys, air, percussion and stereo
   room are synthesized locally, including in the standalone HTML file. */
(function(D){
'use strict'
const hz=n=>440*Math.pow(2,(n-69)/12)
const levels={guitar:.134,harp:.14,lute:.12,keys:.136,bass:.144,bell:.086,bow:.057,flute:.086,reed:.086,foot:.096,brush:.052,seed:.048}
const partials={
 // Harmonic weights, decay in seconds, damping of upper partials, stiffness.
 guitar:[[1,.66,.36,.19,.061,.13,.09,.04,.07,.04,.02],.62,.56,.00006],
 lute:[[1,.78,.51,.28,.21,.13,.11,.08,.06,.03],.49,.54,.00012],
 harp:[[1,.39,.18,.23,.07,.03,.018],.72,.44,.00019],
 keys:[[1,.41,.22,.046,.09,.043,.02],.96,.48,.00021],
 bass:[[1,.6,.28,.12,.09,.09,.032,.018],.57,.37,.00004],
 bell:[[1,.29,.28,.21,.057,.022],.88,.48,0]
}
function random(seed){
 return ()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1}
}
// Damped resonators model each vibrating string. Slightly different
// tunings on the two courses of the lute give it its shimmer.
function partial(data,freq,rate,life,volume,phase){
 const r=Math.exp(-1/(life*rate)),theta=2*Math.PI*freq/rate
 const a=2*Math.cos(theta)*r,b=r*r
 let p=volume*Math.sin(phase),q=volume*Math.sin(phase-theta)/r
 const end=Math.min(data.length,Math.trunc(8*life*rate))
 for(let i=0;i<end;i++){
   data[i]+=p
   const next=p*a-q*b;q=p;p=next
 }
}
function sample(ctx,voice,root){
 const rate=24000,strings=partials[voice],size=strings?3.45:voice==='air'?1:.44
 const buffer=ctx.createBuffer(1,rate*size,rate),data=buffer.getChannelData(0)
 const rand=random(root*349+voice.charCodeAt(0))
 if(strings){
   const [weights,decay,damp,stiff]=strings
   const f=hz(root),pair=voice==='lute'||voice==='keys'
   for(const [j,weight] of weights.entries()){
     const h=j+1,ratio=voice==='bell'?[1,2.008,3.02,5.23,8.1,10.12][j]:h*Math.sqrt(1+stiff*h*h)
     const freq=f*ratio
     if(freq>9300)continue
     const duration=decay/(1+damp*j)*Math.pow(2,(57-root)/63)
     const start=rand()*.86,g=weight*(1+rand()*.06)
     partial(data,freq,rate,duration,pair?g*.63:g,start)
     if(pair)partial(data,freq*(voice==='lute'?1.0032:1.0017),rate,duration*.95,g*.45,start+.33)
   }
   const pluck=voice==='guitar'||voice==='lute'||voice==='bass'
   if(pluck){
     partial(data,194,rate,.045,.16,.5)
     partial(data,327,rate,.025,.084,.4)
   }
   let noise=0
   for(let i=0;i<data.length;i++){
     const t=i/rate
     if(i<2000){
       noise+=.46*(rand()-noise)
       data[i]+=noise*(pluck?.16:.045)*Math.exp(-t*95)
     }
     data[i]*=Math.min(1,t/(pluck?.003:.008),(data.length-i)/1200)
   }
 }else if(voice==='foot'){
   for(let i=0;i<data.length;i++){
     const t=i/rate
     data[i]=(Math.sin(2*Math.PI*(79*t+.62*(1-Math.exp(-t*105))))+.09*rand()*Math.exp(-t*85))*Math.exp(-t*15)*Math.min(1,t*300)
   }
 }else{
   let low=0,high=0
   for(let i=0;i<data.length;i++){
     const t=i/rate,white=rand()
     low+=.19*(white-low);high+=.83*(white-high)
     data[i]=voice==='air'?low:(high-low)*Math.min(1,t*(voice==='seed'?450:48))*Math.exp(-t*(voice==='seed'?45:21))
   }
 }
 return buffer
}
function room(ctx){
 const rate=ctx.sampleRate,impulse=ctx.createBuffer(2,Math.floor(rate*1.82),rate)
 const rand=random(895)
 for(let ch=0;ch<2;ch++){
   const data=impulse.getChannelData(ch)
   let last=0
   for(let i=0;i<data.length;i++){
     const t=i/rate-.026
     last+=.31*(rand()-last)
     if(t>0)data[i]=last*Math.min(1,t*58)*Math.exp(-t*3.52)
   }
 }
 const space=ctx.createConvolver()
 space.buffer=impulse
 return space
}
function instrument(ctx,voice){
 const shape=voice==='bow'?[1,.62,.37,.24,.16,.073,.052,.03]:voice==='reed'?[1,.17,.32,.056,.083,.018,.024]:[1,.21,.081,.026,.016,.012]
 return ctx.createPeriodicWave(new Float32Array(shape.length+1),new Float32Array([0,...shape]))
}
function gain(ctx,dest,vol){
 const node=ctx.createGain()
 node.gain.value=vol;node.connect(dest)
 return node
}
class Ensemble{
 constructor(ctx,destination){
   this.ctx=ctx
   this.bank=new Map()
   this.waves={}
   this.out=gain(ctx,destination,1)
   this.space=room(ctx)
   this.space.connect(gain(ctx,this.out,.32))
   this.bus=gain(ctx,this.out,1)
   this.bus.connect(this.space)
 }
 buffer(voice,root){
   const id=voice+root
   if(!this.bank.has(id))this.bank.set(id,sample(this.ctx,voice,root))
   return this.bank.get(id)
 }
 play(dest,e,t){
   const {voice,n,d,v,pan}=e,ctx=this.ctx
   const held=voice==='flute'||voice==='reed'||voice==='bow',bow=voice==='bow'
   const attack=bow?.36:held?Math.min(.066,d*.26):.003
   const release=bow?.49:held?.104:voice==='bass'?.09:voice==='bell'?.92:.32
   const end=t+d+release,peak=levels[voice]*v
   const stereo=ctx.createStereoPanner()
   stereo.pan.value=pan;stereo.connect(dest)
   const amp=gain(ctx,stereo,0)
   amp.gain.setValueAtTime(0,t)
   amp.gain.linearRampToValueAtTime(peak,t+attack)
   amp.gain.linearRampToValueAtTime(held?peak*.83:peak,t+d)
   amp.gain.setTargetAtTime(0,t+d,release/4)
   if(!held){
     const base=partials[voice]?Math.round(n/5)*5:60
     const src=ctx.createBufferSource()
     src.buffer=this.buffer(voice,base)
     src.playbackRate.value=hz(n)/hz(base)
     src.connect(amp);src.start(t);src.stop(end)
     return
   }
   const wave=this.waves[voice]??=instrument(ctx,voice)
   const vibrato=ctx.createOscillator(),amount=ctx.createGain()
   vibrato.frequency.value=(bow?4.1:4.95)+(n%4)*.13
   amount.gain.setValueAtTime(0,t);amount.gain.linearRampToValueAtTime(bow?4:10,t+.38)
   vibrato.connect(amount);vibrato.start(t);vibrato.stop(end)
   for(const cents of bow?[-5,6]:[0]){
     const o=ctx.createOscillator()
     o.setPeriodicWave(wave)
     o.frequency.value=hz(n)
     o.detune.setValueAtTime(cents-(bow?0:19),t)
     o.detune.linearRampToValueAtTime(cents,t+.07)
     amount.connect(o.detune)
     o.connect(bow?gain(ctx,amp,.65):amp)
     o.start(t);o.stop(end)
   }
   if(!bow){
     const src=ctx.createBufferSource(),hiss=gain(ctx,amp,.042)
     hiss.gain.setValueAtTime(.19,t);hiss.gain.exponentialRampToValueAtTime(.04,t+.12)
     src.buffer=this.buffer('air',60);src.loop=true
     src.connect(hiss);src.start(t);src.stop(end)
   }
 }
}

// Schedule on the audio clock. Simulation speed, pausing to draw, and a
// pause between animation frames never change the tempo.
function soundtrack(ctx,changed){
 const band=new Ensemble(ctx,ctx.destination)
 let index=-1,next=0,start=0,offset=0,fixed=false,channel,timer
 const fade=(param,to,tau)=>param.setTargetAtTime(to,ctx.currentTime,tau)
 function stop(){
   if(!channel)return
   offset=Math.max(0,ctx.currentTime-start)
   fade(channel.gain,0,.19)
   channel=null
   clearInterval(timer)
 }
 function schedule(){
   const now=ctx.currentTime
   for(;;){
     const song=D.performanceFor(D.songs[index])
     if(next===song.events.length){
       if(start+song.duration>now+.6)break
       start+=song.duration;next=0
       if(!fixed){index=(index+1)%D.songs.length;changed(index)}
       continue
     }
     const e=song.events[next],t=start+e.time
     if(t>now+.6)break
     if(t>=now-.056)band.play(channel,e,Math.max(now,t))
     next++
   }
 }
 function set(id,lock,volume){
   fixed=lock
   if(index!==id){
     stop();offset=0;index=id
   }
   fade(band.out.gain,volume,.035)
   if(!volume){stop();return}
   if(channel)return
   channel=gain(ctx,band.bus,0)
   start=ctx.currentTime+.07-offset
   next=0
   fade(channel.gain,1,.19)
   schedule()
   timer=setInterval(schedule,140)
 }
 return {set,stop}
}
Object.assign(D,{Ensemble,soundtrack})
})(globalThis.Dust)
