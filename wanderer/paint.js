/* Pixel scenery, characters and visual feedback. Nothing here advances the puzzle. */
(function(D){
'use strict'
const A=D.Wander,{plugs,stars,mirrors,rays,clamp,deep}=A
const gold='#ffda78',milk='#fff6c2',sky='#75f7ff',rose='#ff809c',ink='#080f23',mint='#98ffac'
const {sin,cos,round,PI}=Math
const rand=D.rng(13733)
const dust=Array.from({length:84},()=>[rand()*400,rand()*180,rand(),rand()])
const canopy=Array.from({length:560},()=>[rand(),rand(),rand(),rand()])
let c,t,aspect=1
// Correct tall phones and wide landscape screens around each object's anchor.
// The feet, collision surfaces and touch coordinates stay in world space.
function upright(x,y){
 c.save();c.translate(x,y);c.scale(clamp(aspect,.67,1.45),1);c.translate(-x,-y)
}
const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(round(x),round(y),w,h)}
function line(x,y,u,v,f,w=1){
 const d=Math.max(Math.abs(u-x),Math.abs(v-y),1)
 c.fillStyle=f
 for(let i=0;i<=d;i++)c.fillRect(round(x+(u-x)*i/d),round(y+(v-y)*i/d),w,w)
}
function glow(x,y,r,col,opacity=1){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col+'00')
 c.save();c.globalAlpha*=opacity;c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function gem(x,y,r,color,fill){
 for(let i=-r;i<=r;i++){
   const d=r-Math.abs(i)
   box(x-d,y+i,d*2+1,1,color)
   if(d&&fill)box(x-d+1,y+i,d*2-1,1,fill)
 }
}
function flash(x,y,r,col){
 box(x-r,y,2*r+1,1,col);box(x,y-r,1,2*r+1,col)
 if(r>=3)box(x-1,y-1,3,3,col)
}
function disk(x,y,r,col){
 for(let j=-r;j<=r;j++){
   const w=Math.floor(Math.sqrt(r*r-j*j));box(x-w,y+j,2*w+1,1,col)
 }
}
function txt(str,x,y,color=milk,size=10){
 c.save();c.font=size+'px Jersey, monospace';c.textAlign='center';c.textBaseline='middle'
 c.lineJoin='round';c.lineWidth=2.5;c.strokeStyle=ink;c.strokeText(str,x,y)
 c.fillStyle=color;c.fillText(str,x,y);c.restore()
}
function sprite(id,x,y,h){
 const image=D.sheet[id],w=round(h*image.width/image.height)
 c.drawImage(image,round(x-w/2),round(y-h),w,h)
}
function guide(x,y,u,v,col=gold){
 const d=Math.hypot(u-x,v-y)
 for(let i=3;i<d-3;i+=5){
   const k=i/d
   box(x+(u-x)*k,y+(v-y)*k,2,1,'#263342')
   box(x+(u-x)*k,y+(v-y)*k-1,2,1,col)
 }
 const k=(t*.5)%1
 flash(x+(u-x)*k,y+(v-y)*k-1,2,milk)
 for(const [a,b] of [[x,y],[u,v]]){
   glow(a,b,11,col,.6);gem(a,b,4,ink);gem(a,b,3,col,ink);box(a,b,1,1,milk)
 }
}
function beam(x,y,u,v,col){
 c.save();c.globalCompositeOperation='lighter'
 const vertical=x===u
 for(let i=5;i>=0;i--){
   const k=vertical?i:0,l=vertical?0:i
   box(Math.min(x,u)-k,Math.min(y,v)-l,Math.abs(x-u)+2*k+1,Math.abs(y-v)+2*l+1,col+(i===0?'ed':i===1?'4b':'12'))
 }
 const k=t%1;flash(x+(u-x)*k,y+(v-y)*k,1,'#ffffff')
 c.restore()
}
function doorway(x,y,ready){
 upright(x,y)
 const col=ready?gold:'#90a6c6'
 glow(x,y-17,36,col,ready?.35:.1)
 for(let j=-12;j<=12;j++){
   const h=28+round(Math.sqrt(144-j*j))
   box(x+j,y-h,1,h,'#080d24')
   box(x+j,y-h+3,1,h-3,ready?'#54274e':'#12213c')
   if(ready)box(x+j,y-h+6,1,h-6,Math.abs(j)>9?'#fb8b54':'#6d3744')
 }
 if(ready){
   glow(x,y-10,18,'#ff8c22',.95)
   for(let i=0;i<22;i++){
     const z=(t*.36+i*.316)%1
     box(x+sin(t+i*3)*8,y-z*32,1,i%3+1,i%2?gold:'#fff0a5')
   }
   for(let i=0;i<3;i++)box(x-10,y-i-1,21,1,i?gold:milk)
 }
 for(const side of [-1,1]){
   const p=x+side*13
   for(let i=0;i<5;i++){
     box(p-4,y-6-i*6,9,6,ink);box(p-3,y-5-i*6,7,5,'#4b5366')
     box(p-3,y-5-i*6,1,5,'#9094a0');box(p-2,y-5-i*6,5,1,'#87858a')
   }
   for(const h of [0,26]){
     box(p-5,y-h-4,11,4,'#392745');box(p-5,y-h-4,11,1,col);box(p-4,y-h-3,9,1,'#af7444')
   }
   box(p,y-24,1,17,col);gem(p,y-16,3,col,ink)
   for(let j=0;j<13;j++){
     const h=y-29-round(Math.sqrt(196-j*j)),a=x+side*j
     box(a,h,1,8,ink);box(a,h+1,1,5,'#63556b');box(a,h+1,1,1,col);box(a,h+6,1,1,col)
   }
 }
 gem(x,y-41,7,ink);gem(x,y-41,6,col,'#603649');gem(x,y-41,3,ready?milk:'#495375')
 if(ready){
   glow(x,y-41,12,gold,.5);flash(x,y-41,3,milk)
   const b=round(sin(t*2)*1.8)
   for(let i=0;i<4;i++)box(x-3+i,y-55+b+i,7-2*i,1,milk)
 }else sprite('lock',x,y-11,12)
 c.restore()
}
function traveler(s,id,scarf){
 const walking=!!s.dest,swim=id===3&&deep(s.x)&&!s.lead
 const stride=walking?sin(s.walk*.38):0
 upright(round(s.x),round(s.y));c.translate(round(s.x),round(s.y));c.scale(s.face,1)
 const bob=round(walking?Math.abs(stride)*1.6:sin(t*2.8)*.67)
 if(!swim)box(-10,-1,21,2,'#00061a91')
 for(const side of [-1,1]){
   const x=side*4+round(stride*side*2),y=-4-round(Math.max(0,stride*side)*3)
   box(x-3,y,6,4,ink);box(x-2,y,4,3,s.lead?'#8297b5':'#884841');box(x-2,y,4,1,s.lead?sky:'#f39a47')
 }
 c.translate(0,-bob)
 for(let i=0;i<20;i++){
   const y=-12+sin(t*4-i*.42)*(i/12)-i*(walking?.26:.08)
   box(-i,y,1,4,scarf?'#7233dc':'#8c1833');box(-i,y,1,2,scarf?'#43beff':'#ff5636');box(-i,y,1,1,scarf?sky:i===18?milk:'#ff9367')
   if(scarf&&i>8&&(i+Math.floor(t*12))%7===0)flash(-i,y,1,milk)
 }
 // Use the same hooded alchemist as Dustfall, with independent feet, scarf and lantern.
 c.drawImage(D.sheet.mage,0,0,21,27,-10,-27,20,24)
 if(t%4.8<.12)box(-1,-17,6,1,'#09081b')
 const ly=-9+sin(t*3+s.walk*.21)*.9
 line(5,-9,11,ly-2,'#9e5f39',2);box(9,ly-4,3,4,ink)
 box(7,ly-1,7,7,ink);box(8,ly,5,5,'#ec7428');box(9,ly,3,4,milk);box(7,ly-2,7,1,gold)
 glow(10,ly+2,21,'#ff9332',.6);glow(10,ly+2,9,gold,.7)
 if(s.wisp)wisp(-14,-23,2)
 c.restore()
}
function wisp(x,y,r=4){
 upright(x,y)
 y+=sin(t*3)*2
 glow(x,y,5*r,'#28b5ff',.6);glow(x,y,2*r,sky,.8)
 for(const dir of [-1,1]){
   const h=round(sin(t*11)*2)
   line(x+dir*r,y,x+dir*(r+3),y+h-2,'#c4fffa',2)
   box(x+dir*(r+1),y+2,1,1,sky)
 }
 gem(x,y,r,sky,'#165aaa');flash(x,y,r-1,'#f4ffff')
 c.restore()
}
function mirror(x,y,sign,i,highlight){
 upright(x,y)
 const col=highlight?milk:gold
 glow(x,y,18,'#f4a83a',highlight?.62:.22)
 for(const [r,f] of [[12,ink],[11,'#9c683c'],[10,col],[9,'#0d1d34'],[7,'#183653']])disk(x,y,r,f)
 for(const k of [-1,1]){box(x+k*10-1,y-1,3,3,'#794850');box(x+k*10,y,1,1,gold)}
 const slope=sign?1:-1
 line(x-6,y-6*slope,x+5,y+5*slope,'#61d6ed',3)
 line(x-6,y-6*slope,x+6,y+6*slope,'#f6ffff',1)
 if(i){
   disk(x+10,y-9,6,highlight?milk:ink);txt(i,x+10,y-9,milk,12)
 }else flash(x+4,y-9,2,milk)
 c.restore()
}
function cold(q){
 const s=q.s
 for(const [i,[x,y,w,h]] of plugs.entries())if(!s.thawed[i]){
   const a=x+w/2,b=y+h/2
   box(x,y,w,h,'#204a9880');box(x,y,w,1,milk);box(x,y,1,h,sky)
   for(let j=0;j<w;j+=4)box(x+j,y,2,h,'#b8faff4f')
   glow(a,b,17,'#64ffff',.6);gem(a,b,8,ink);gem(a,b,7,sky,'#124074')
   sprite(D.FIRE,a,b+4,9)
 }
 if(!s.frozen)for(const x of [121,274]){
   const y=110+round(sin(t*2+x))
   glow(x,y,21,sky,.24)
   sprite(D.FROST,x,y+14,12)
 }
}
function tree(q){
 const s=q.s,g=s.tree,x=190,y=140,h=round(20+64*g)
 // Stump and twisting double trunk, grown from the same base as the walkable limbs.
 for(const side of [-1,1])for(let i=0;i<22;i++){
   const v=round(i*i/25)
   box(x+side*i,y-19+v,side*3,19-v,'#512e35');box(x+side*i,y-19+v,side*2,2,'#e49d57')
 }
 for(let j=0;j<h;j++){
   const a=x+sin(j*.11)*2,r=round(11-j*.055+sin(j*.2))
   box(a-r,y-j,r*2,1,'#361e2b')
   for(let i=-r+1;i<r;i++){
     const v=(i+round(3*sin(j*.07+i)) +20)%8
     box(a+i,y-j,1,1,['#713739','#a85338','#542534','#693039','#7a3936','#b76039','#db8848','#8f4932'][v])
   }
   if(s.planted)box(a+sin(j*.2)*6,y-j,2,1,mint)
 }
 if(g>.28){
   const spread=clamp((g-.28)/.72,0,1)
   for(const side of [-1,1]){
     const len=round((side<0?99:60)*spread)
     for(let j=0;j<len;j++){
       const a=x+j*side,b=y-h+round(8*sin(PI*j/len))
       box(a,b,side*2,round(12-6*j/len),'#592d30')
       box(a,b,side*2,3,'#df8446')
       if(j%11===0)line(a,b,a+side*9,b-12,'#944025',2)
     }
   }
   const palette=['#443441','#733740','#bc4c2d','#ea6c34','#feab3b','#ffe57d']
   // Curved limbs fan out under the crown. Each fork retains a dark underside.
   for(const side of [-1,1])for(let i=0;i<3;i++){
     const len=(i+1)*(side<0?29:18)*spread
     for(let j=0;j<len;j++){
       const u=x+j*side,z=y-h+(13+8*i)*(1-j/len)**1.7,w=round(9-6*j/len)
       box(u,z,side*2,w,'#3a2031');box(u,z,side*2,w-2,'#81442f')
       box(u,z,side*2,2,'#db823d')
       if(j%17===8)line(u,z+1,u+side*6,z-9,'#ac5630',2)
     }
   }
   for(const [a,b,k,v] of canopy){
     const u=x+(a*159-99)*spread,z=y-h-9+sin(19*a)*4+sin(a*41)*2+b*15+v*4
     box(u,z,2+round(k*4),2+round(v*4),palette[clamp(Math.floor(6-5*b-v*2),0,5)])
     if(v<.05)line(u,z+3,u+1,z+15+18*k,'#8ac767')
     if(v>.92)box(u+1,z,2,1,milk)
   }
   if(g===1){
     box(91,56,160,5,'#833e2f');box(91,56,160,1,milk);box(91,57,160,1,'#f5a849')
     for(let j=0;j<10;j++)box(185,62+j*8,10,1,'#ffce62')
   }
 }
 if(!g){
   glow(x,130,21,s.wet?sky:gold,.47);gem(x,130,9,ink);gem(x,130,8,s.wet?sky:gold,'#26435c')
   sprite(s.wet?D.SPORE:D.WATER,x,136,12)
 }
 beam(13,27,190,27,gold)
 beam(190,27,190,s.light?y-h:0,gold)
 disk(13,27,8,'#ad6535');sprite('sun',13,34,15)
 mirror(190,27,s.light,0,s.planted&&!s.light)
 if(g>=1)glow(190,50,43,'#fba33d',.4)
}
function ruins(q,front){
 const s=q.s,a=s.tide
 if(front){
   for(let j=0;j<12;j++)box(73,a+j*9,254,9,'#159add1b')
   for(let i=73;i<327;i++){
     if(a>64&&((i>=109&&i<161)||(i>=241&&i<280)))continue
     const y=a+sin(i*.12+t*3)*.75+sin(i*.22-t*2)*.5
     box(i,y,1,1,sky);box(i,y+1,1,2,'#28aff790')
   }
   return
 }
 const g=c.createLinearGradient(0,a,0,156)
 g.addColorStop(0,'#0c9cc66e');g.addColorStop(1,'#05275eec')
 c.fillStyle=g;c.fillRect(73,a,254,156-a)
 for(const x of [116,154,247,274]){
   for(let j=1;j<64;j+=5){
     box(x-1,j,3,4,'#1a2339');box(x,j+1,1,2,'#aa8a62')
     box(x,j+4,1,2,'#111831')
   }
   gem(x,63,3,'#583849',gold)
 }
 for(let j=154;j<157;j++)box(152,j,93,1,j===155?(q.pressure?mint:gold):'#684b39')
 for(const [u,v,r] of dust){
   const x=74+u*.61,y=155-(v+t*(6+r*9))%(155-a)
   if(y>a+2)box(x,y,1,2,'#bcffff90')
 }
 for(const [i,[x,y]] of [[201,48],[303,156]].entries()){
   const lit=s.bells[i],col=lit?mint:gold
   if(y===48)line(x,0,x,y-20,'#c4a67b',1)
   upright(x,y)
   glow(x,y-11,23,col,.38)
   gem(x,y-12,12,ink);gem(x,y-12,11,col,'#23354b')
   if(lit)sprite('star',x,y-6,12)
   else{
     box(x-4,y-15,9,7,col);box(x-2,y-17,5,3,col);box(x-6,y-9,13,2,col);box(x-1,y-6,3,2,milk)
     box(x-3,y-14,2,4,milk);box(x-4,y-9,9,1,'#f29445')
   }
   c.restore()
 }
 const down=q.pressure
 box(119,152,35,5,ink);box(121,down?154:151,31,3,down?mint:gold)
 for(let i=0;i<5;i++)box(123+6*i,down?154:152,3,1,milk)
 if(!down){glow(136,149,17,gold,.4);sprite('gear',136,149,11)}
 if(s.anchor!==null){
   box(s.anchor-7,141,15,13,ink);box(s.anchor-6,142,13,11,'#805045')
   sprite('gear',s.anchor,153,12)
 }
 const h=clamp(round((a-49)*.85),0,35)
 for(let k=0;k<h;k+=4){box(243,121+k,6,4,'#58485c');box(244,121+k,4,3,'#ca995b');box(244,121+k,1,2,gold)}
 if(h>2)sprite('lock',246,125+h/2,10)
}
function observatory(q,hot){
 const {s}=q,{lit,beams}=q.rays
 for(const [i,[x,y]] of stars.entries()){
   upright(x,y)
   const col=rays[i]
   glow(x,y,lit[i]?25:13,col,lit[i]?.65:.28)
   gem(x,y,11,ink);gem(x,y,10,col,lit[i]?col:'#1c162e')
   flash(x,y,6,lit[i]?milk:col)
   c.restore()
 }
 for(const a of beams)beam(...a)
 beam(200,0,200,71,'#fff4cf')
 glow(200,73,25,'#fd8bff',.52);sprite(D.PRISM,200,84,22)
 const linked=hot<0?[]:A.linked(hot)
 if(hot>=0)for(const i of linked)if(i!==hot)guide(...mirrors[hot],...mirrors[i],milk)
 mirrors.forEach(([x,y],i)=>mirror(x,y,s.facets[i],i+1,linked.includes(i)))
 for(const [a,b,col,active] of [[92,161,rays[0],lit[0]],[239,308,rays[1],lit[1]&&lit[2]]]){
   if(active){beam(a,151,b,151,col);box(a,152,b-a,4,col+'99')}
   for(let i=a;i<b;i+=5)box(i,152,2,1,col)
   for(const x of [a,b])gem(x,151,3,col,ink)
 }
 box(187,150,27,3,s.sun?gold:'#977254')
 if(s.sun)glow(200,148,18,gold,.43)
}
class Painting{
 constructor(canvas){
   this.ctx=canvas.getContext('2d')
   new ResizeObserver(([entry])=>{
     const {width,height}=entry.contentRect
     if(width)aspect=height*400/(width*180)
   }).observe(canvas)
   this.layer=document.createElement('canvas')
   this.layer.width=800;this.layer.height=360
   this.particles=[]
 }
 set(q){
   this.q=q;this.particles=[]
   D.terrain(q.world,q.l.biome,this.layer)
 }
 burst(type,x,y){
   const col=({ember:'#ff784b',frost:sky,spore:mint,wet:sky,bloom:'#ffc54f',wisp:sky,boots:sky,won:milk})[type]||gold
   const n=type==='won'?96:type==='bloom'?74:18
   for(let i=0;i<n;i++){
     const a=Math.random()*PI*2,r=Math.random()*(n>30?81:36)
     this.particles.push({x,y,dx:r*cos(a),dy:r*sin(a)-16,life:0,max:.4+Math.random()*.8,col})
   }
 }
 render(time,dt,tool,drag,hover,pin){
   const q=this.q,{id,l,s}=q
   t=time;c=this.ctx
   D.draw(c,q.world,t,null,null,false,this.layer)
   c.save();c.scale(2,2);c.imageSmoothingEnabled=false
   for(const [x,y,k,p] of dust){
     const a=x+sin(t*k+p*9)*4,b=(y+(id===1?1:-1)*(t*(k*7+3)%180)+180)%180
     if(id===1)box(a,b,1,1,'#dfffffc4')
     else if(id===2)box(a,b,2,1,'#ffb935ba')
     else if(p>.8&&sin(t+x)>.7)flash(a,b,1,'#ffefa8')
   }
   if(id===1)cold(q)
   if(id===2)tree(q)
   if(id===3)ruins(q,false)
   if(id===4)observatory(q,hover&&tool==='turn'?mirrors.findIndex(([x,y])=>Math.hypot(x-hover.x,y-hover.y)<19):-1)
   doorway(...l.exit,q.ready)
   if(!s.wisp)wisp(...l.wisp)
   if(tool==='stone'&&!drag){
     if(id===0){
       if(!s.lines.some(([x,,u])=>x<=88&&u>105))guide(86,112,164,90)
       if(!s.lines.some(([x,,u])=>x<=231&&u>=308))guide(229,90,309,118)
     }
     if(id===2&&s.tree===1)guide(250,56,309,56)
   }
   if(s.dest&&!s.won){
     const x=s.dest.x,y=s.dest.y
     gem(x,y,4,ink);gem(x,y,3,milk,'#a65532')
     glow(x,y,11,gold,.4)
   }
   traveler(s,id,this.scarf)
   if(id===3)ruins(q,true)
   if(drag&&tool==='stone'){
     const {path:[a,b,u,v],error}=q.line(drag.x,drag.y,drag.u,drag.v)
     line(a,b,u,v,error?'#f45b66b0':'#d2fbffbc',3)
     guide(a,b,u,v,error?rose:sky)
   }
   if(pin){
     const [x,y]=q.snap(pin.x,pin.y)
     glow(x,y,14,sky,.68);gem(x,y,5,sky,ink);flash(x,y,2,milk)
   }
   this.particles=this.particles.filter(p=>(p.life+=dt)<p.max)
   for(const p of this.particles){
     const a=p.life,b=1-a/p.max,x=p.x+p.dx*a,y=p.y+p.dy*a+a*a*24
     c.globalAlpha=b;flash(x,y,round(b*1.5),p.col)
   }
   c.restore()
 }
}
A.Painting=Painting
})(globalThis.Dust)
