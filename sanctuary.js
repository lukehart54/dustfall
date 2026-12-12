/* The hourglass on the title screen is a miniature falling-grain board.
   It has its own clock and seeded noise. It cannot advance a saved room. */
(function(D){
'use strict'
const canvas=document.getElementById('orrery'),holder=document.getElementById('dial')
const ctx=canvas.getContext('2d'),rand=D.rng(54091)
const palettes={
  [D.SAND]:['#e87323','#ffa531','#ffce59','#ffe19a','#fff7cd'],
  [D.WATER]:['#125ab1','#1a91ed','#25c5ff','#68eeff','#e9ffff'],
  [D.SPORE]:['#2a9474','#35c860','#77dc39','#c7ff61','#fffab8'],
  [D.MIST]:['#9323bb','#c84fea','#f875e5','#ffa2fd','#ffddff'],
  [D.FIRE]:['#bc2920','#fc4211','#ff7d32','#ffc74a','#ffeaac']
}
const order=[D.WATER,D.SPORE,D.SAND,D.FIRE,D.MIST]
let material=D.SAND,now=0,prev=0,lastTick=0,cx,cy
const motes=Array.from({length:230},()=>[rand(),rand(),rand(),rand()*7])
const round=Math.round
function px(x,y,w,h,col){
 ctx.fillStyle=col;ctx.fillRect(round(x),round(y),w,h)
}
function star(x,y,r,col){px(x-r,y,2*r+1,1,col);px(x,y-r,1,2*r+1,col)}
function shine(x,y,r,color,a){
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,color+'00')
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()
}
function orbit(r,col,part=1,offset=0){
 for(let n=0;n<r*7*part;n++){
   const a=offset+n*Math.PI*2/(r*7)
   px(Math.cos(a)*r,Math.sin(a)*r,1,1,col)
 }
}
function gem(x,y,r,col){
 for(let j=-r;j<=r;j++){
   const n=r-Math.abs(j)
   px(x-n,y+j,n*2+1,1,j>0?'#68302b':'#ffe3a0')
   if(n>=1)px(x-n+1,y+j,n*2-1,1,'#452a25')
   if(n>=2)px(x-n+2,y+j,n*2-3,1,col)
 }
 px(x-1,y-1,2,2,'#fffccc')
}
const board=new Uint8Array(83*129),mid=41
const radius=y=>Math.min(37,Math.floor(2.4+Math.max(0,Math.abs(y-64)-2)*.91))
function resetDust(){
 board.fill(0)
 for(let y=14;y<=128;y++)for(let x=-radius(y);x<=radius(y);x++){
   if(y<65||y>116+Math.abs(x)*.18||Math.abs(x)<1)board[y*83+mid+x]=1+Math.floor(rand()*4)
 }
}
function tick(){
 for(let x=-10;x<=10;x++)if(rand()<.43)board[128*83+mid+x]=0
 for(let y=127;y>=0;y--){
   const r=radius(y),r2=radius(y+1),sign=rand()<.5?-1:1
   for(let k=-r;k<=r;k++){
     const x=k*sign,i=y*83+mid+x
     if(!board[i])continue
     const d=rand()<.5?1:-1
     let j=i+83
     if(Math.abs(x)>r2||board[j]){
       if(Math.abs(x+d)<=r2&&!board[j+d])j+=d
       else if(Math.abs(x-d)<=r2&&!board[j-d])j-=d
       else if(material===D.WATER&&Math.abs(x+d)<=r&&!board[i+d])j=i+d
       else continue
     }
     board[j]=board[i];board[i]=0
   }
 }
 for(let j=0;j<10;j++){
   const x=Math.floor(rand()*71)-35,i=mid+x
   if(!board[i+83*19])board[i]=1+Math.floor(rand()*4)
 }
}
function clock(t){
 const pal=palettes[material]
 shine(0,0,163,'#0dd7e3',.33);shine(0,0,90,pal[0],.32)
 orbit(133,'#ffe7945c');orbit(111,'#ffe79485');orbit(109,'#ffbe5755')
 for(let n=0;n<12;n++){
   const a=Math.PI*n/6
   orbit(128,'#d59e57aa',.064,a+.06)
   orbit(126,'#ffce70c9',.047,a+.095)
   const x=Math.cos(a)*127,y=Math.sin(a)*127
   if(n%3===0){shine(x,y,19,pal[1],.48);gem(x,y,7,pal[2])}
   else gem(x,y,4,'#f39c3d')
 }
 for(let j=0;j<96;j++){
   const a=t*.035+j*Math.PI/48
   for(let r=114;r<(j%4?117:121);r++)px(r*Math.cos(a),r*Math.sin(a),1,1,j%4?'#ffdda96e':'#ffe79ba8')
 }
 for(let i=0;i<18;i++){
   const a=i*7.18+t*(i%2?-.14:.11),r=93+12*Math.sin(i*83+t*.6)
   const x=r*Math.cos(a),y=r*Math.sin(a)
   if(i%4===0)shine(x,y,13,pal[2],.5)
   star(x,y,i%3?1:2,i%3?pal[3]:'#fffce5')
 }
 // Cast shadows, brass columns, bevels and the two halves of the glass.
 for(const side of [-1,1]){
   const x=side*51
   px(x-5,-72,11,144,'#231e2e');px(x-3,-72,7,144,'#813d28')
   px(x-2,-70,2,140,'#f6ac54');px(x,-70,1,140,'#ffdf82');px(x+1,-70,2,140,'#b15b29')
   for(const s of [-1,1]){
     const y=s*58
     px(x-7,y-8,15,16,'#49202a');px(x-6,y-7,13,13,'#995029')
     px(x-5,y-6,11,3,'#ffcd6d');px(x-4,y-5,3,9,'#e9933e')
     px(x-6,y+4,13,2,'#f7bc5a')
   }
   gem(x,0,9,pal[2]);shine(x,0,14,pal[2],.32)
 }
 for(let y=0;y<=128;y++){
   const r=radius(y),v=y-64
   px(-r-4,v,2*r+9,1,'#091632')
   px(-r-3,v,2*r+7,1,'#206380')
   px(-r-1,v,2*r+3,1,'#09243c')
   px(-r+1,v,2*r-1,1,'#114365')
   px(-r-3,v,1,1,'#ccffff');px(r+2,v,1,1,'#80e9f8')
   for(let x=-r;x<=r;x++){
     const upwards=material===D.FIRE||material===D.MIST
     const row=upwards?128-y:y,i=mid+x+row*83,b=board[i]
     if(b){
       const ripple=Math.round(Math.sin(x*.28+t*4)*1.4)
       const surface=!board[i-83]
       if(material===D.WATER){
         px(x,v,1,1,pal[surface?4:Math.max(0,Math.min(3,ripple+1+(b===2?1:0)))])
       }else if(material===D.FIRE)px(x,v,1,1,pal[surface?3:(b+Math.floor(t*10))%4])
       else px(x,v,1,1,pal[surface?4:b===4&&y<62?1:b-1])
     }
   }
   if(r>12){
     px(3-r,v,2,1,'#cff9ff6d');px(6-r,v,1,1,'#e2ffff5e')
     if((v>41&&v<55)||(v<-32&&v>-55))px(2-r,v,3,1,'#ccffffcb')
     px(r-4,v,3,1,'#9cdcff41')
   }
 }
 for(const s of [-1,1]){
   const y=72*s
   px(-62,y-7,125,16,'#19152a')
   px(-59,y-9,119,18,'#522339')
   px(-60,y-6,121,13,'#a34a25');px(-60,y-6,121,3,'#ffdb7e')
   px(-57,y-6,115,1,'#fff4b7');px(-58,y-3,117,2,'#eb8b31')
   px(-58,y+4,117,1,'#ffb742')
   for(let u=-52;u<=52;u+=13)gem(u,y,3,'#ffb33d')
   gem(0,y,11,pal[1]);gem(0,y,6,pal[3])
   shine(0,y,24,pal[1],.38)
   for(const x of [-52,52]){
     gem(x,y,7,'#cf6625');px(x-2,y-2,5,4,'#ffe391')
   }
 }
 shine(0,0,19,pal[2],.75);shine(0,36,39,pal[1],.22)
 star(-37,-42,5,'#fffcda');star(40,53,3,'#e3ffff')
 for(let n=0;n<27;n++){
   const f=(n*.3541+t*.95)%1
   px(Math.sin(n*17)*f*9,f*59*(material===D.FIRE||material===D.MIST?-1:1),1,2,pal[n%5])
 }
}
function render(ms,motion){
 const dt=Math.min(70,Math.max(0,ms-prev));prev=ms
 if(motion)now+=dt/1000
 const w=canvas.clientWidth,h=canvas.clientHeight
 const portrait=w<=h
 const size=portrait?Math.min(w*.73,h*.33):Math.min(w*.48,h*.76)
 const scale=size/300,W=round(w/scale),H=round(h/scale)
 if(canvas.width!==W||canvas.height!==H){
   canvas.width=W;canvas.height=H
   cx=portrait?W*.5:W*.725;cy=portrait?H*.193:H*.472
   holder.style.left=(cx*scale)+'px'
   holder.style.top=((cy+161)*scale)+'px'
 }
 ctx.clearRect(0,0,W,H)
 if(motion)for(lastTick+=dt;lastTick>21;lastTick-=21)tick()
 const t=now
 for(const [a,b,r,q] of motes){
   const x=W*a+Math.sin(q+t*.5)*8,y=H-((H*b+t*(2+r*7))%H)
   ctx.globalAlpha=.32+.28*Math.sin(t*1.4+q)
   if(r>.84)shine(x,y,6,r<.92?'#82f7ff':'#ffab32',.26)
   star(x,y,r>.94?1:0,r<.48?'#acfdff':'#ffd576')
 }
 ctx.globalAlpha=1;ctx.save();ctx.translate(round(cx),round(cy+Math.sin(t*1.4)*2))
 clock(t);ctx.restore()
}
function init(onChange){
 resetDust()
 for(const t of order){
   const el=document.createElement('button')
   el.innerHTML=D.icon(t,20);el.setAttribute('aria-label',D.names[t]+' hourglass')
   el.style.setProperty('--tone',D.colors[t])
   el.setAttribute('aria-pressed',material===t)
   el.onclick=()=>{
     material=t
     for(const b of holder.children)b.setAttribute('aria-pressed',el===b)
     onChange(t)
   }
   holder.append(el)
 }
}
D.sanctuary={init,render}
})(globalThis.Dust)
