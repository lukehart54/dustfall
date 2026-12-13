(function(D){
'use strict'
const {ROCK,STONE,SAND,WATER,FIRE,STEAM,WOOD,ICE,GLASS,VENT,COLD,GATE,OIL,FROST,ACID,SPORE,VINE,MIST,LAVA,W,H,N,sheet,colors,rng}=D
const width=W*2,height=H*2
const make=(x,y)=>Object.assign(document.createElement('canvas'),{width:x,height:y})
const blocks=make(width,height),particles=make(W,H),pg=particles.getContext('2d'),img=pg.createImageData(W,H),px=new Uint32Array(img.data.buffer)
let c,random
const int=(n)=>Math.floor(random()*n),pick=(a)=>a[int(a.length)],rnd=Math.round
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(rnd(x),rnd(y),w,h)}
function light(x,y,r,col,str=1){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col+'00');c.save();c.globalAlpha*=str;c.globalCompositeOperation='lighter'
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function sprite(id,x,y,h){const s=sheet[id];const w=rnd(h*s.width/s.height);c.drawImage(s,rnd(x-w/2),rnd(y-h),w,h)}
function line(x,y,u,v,f,k=1){
 const d=Math.max(Math.abs(x-u),Math.abs(y-v),1)
 c.fillStyle=f
 for(let a=0;a<=d;a++)c.fillRect(rnd(x+(u-x)*a/d),rnd(y+(v-y)*a/d),k,k)
}
function diamond(x,y,r,col,k=1){
 line(x,y-r,x+r,y,col,k);line(x+r,y,x,y+r,col,k);line(x,y+r,x-r,y,col,k);line(x-r,y,x,y-r,col,k)
}
function star(x,y,s,color){rect(x-s,y,2*s+1,1,color);rect(x,y-s,1,2*s+1,color);if(s>2)rect(x-1,y-1,3,3,color)}
const palettes={
  [STONE]:'4c586e 62728f 879cb6 637692 abbed1',
  [SAND]:'a25b27 d38532 f5aa3d ffd253 ffe381',
  [WATER]:'084ec1 086de4 108ff5 16afff 6feaff',
  [FIRE]:'fc3617 ff7116 ff9624 ffd537 fffab3',
  [STEAM]:'b7d9eb91 b1e1f1a4 c0dcf884 d8f9ff9e ddfaffb7',
  [WOOD]:'512638 864024 b36431 cc7735 fba342',
  [ICE]:'399fc5 51caee 8ee2fb 97f1fb d0f7ff',
  [GLASS]:'478293 5da8ae 8ec8c2 bce8ed e8ffff',
  [VENT]:'862237 c5321c eb4811 ff9725 fff15f',
  [COLD]:'417ba3 5cabcf 77d9ff 89f8ff dcffff',
  [GATE]:'915023 c67420 e69716 ffd337 ffff7e',
  [OIL]:'3c245d 542677 864ec0 a86bf6 d580ff',
  [FROST]:'609edd 85daff bddfff 9effff ffffff',
  [ACID]:'62910b 95c117 b6f100 ceff39 f4ffb1',
  [SPORE]:'577617 7cae1c 79e337 96ff42 f6ff6b',
  [VINE]:'116234 298f39 31ae42 6fe955 aaf76f',
  [MIST]:'ed4fc39a ff6add97 ef82e59a fba3e897 ffd0eeab',
  [D.SALT]:'ab9fa0 ecc897 fff3bb ffffff fff4d9',
  [D.BRINE]:'087768 00a393 28d598 57ebbe 92ffe5',
  [D.SNOW]:'94bcf2 b7dcff caefff e0fcff ffffff',
  [D.SKY]:'af33cf dd55e9 f990fb ffa7eb ffdaf2',
  [D.DUST]:'db843f fcc455 e9f168 fff7ac ffffff',
  [D.CLOUD]:'475589 676ea5 8793c6 9eaee1 e4eaff',
  [D.GALE]:'168778 2dbb99 5be8bc 86fae2 cdffff',
  [D.SPARK]:'ff8132 ffb337 ffd93d fff690 ffffff',
  [D.COPPER]:'823328 b94f2d f28e49 d26a38 ffb36d',
  [D.WET]:'0c6e98 12a9c1 22dacf 62efe3 a5faff',
  [D.MAGNET]:'75123e cf2448 ea415b ff6e77 ffb893',
  [D.IRON]:'39344b 545971 687997 a9b8c8 eaf6ff',
  [D.VOID]:'100629 1f0f37 332255 7534af b17af1',
  [D.SIEVE]:'375761 526962 819e96 b8cac0 d8fff5',
  [D.ECHO]:'502691 7142ba 9461de ce86fd ffa9ff',
  [D.SPRING]:'115ba6 227ec5 24c9ff 68e7ff e2ffff',
  [D.RAY]:'be7824 ffae37 ffd664 fff097 ffffff',
  [D.MIRROR]:'46769a 5eafe7 75daff b4f5ff ffffff',
  [D.PRISM]:'fb84a1 ffe28b 59ffaf 7fdbff e4a2ff',
  [D.SPONGE]:'a05c26 eb9735 e7b842 feca6b fff2a9',
  [D.NECTAR]:'b03c20 dc671c f48f18 ffb534 ffe18a',
  [D.POLLEN]:'f0b732 ffc12f ffe679 fff187 fffaaa',
  [D.BLOOM]:'ba2664 e83d83 f86a91 ffb0ba ffea88',
  [D.EMBER]:'961d2f b92a29 fb5127 ff9431 ffe58c',
  [D.AMBER]:'aa5022 ce762a f79f1e ffc442 ffdf6b',
  [D.PHOENIX]:'c63360 ea5672 ff8944 fff15e ffffea',
  [D.SKYSEED]:'ce3a98 f577db ffc8f4 fc8de0 fff5fc',
  [D.CRYSTAL]:'1995b9 3be2d9 73fafa a5ffff deffff',
  [D.DYNAMO]:'a95228 d08636 f5bb47 ffdf78 fff5ca',
  [D.PLATE]:'136168 188581 25b196 4bdcc1 94fff1',
  [D.BOILER]:'751d2a a52c2d dd4930 f36c39 ffa457',
  [D.SLUICE]:'153777 365ca8 418ecd 62c8ef bee4ff',
  [D.LIFT]:'692793 8d3fb6 c369f8 e59cff fcc7ff',
  [D.BELT]:'17453a 26663f 4aaf54 64df6c caff93',
  [D.RETURN]:'65203b 882e4c c24d61 e88088 ffc8c0',
  [LAVA]:'9d1a0d d92415 f94810 ff8c28 ffe452'
}
function rgba(s){return (Number.parseInt(s.slice(6)||'ff',16)<<24)+(Number.parseInt(s.slice(4,6),16)<<16)+(Number.parseInt(s.slice(2,4),16)<<8)+Number.parseInt(s.slice(0,2),16)}
for(const k in palettes)palettes[k]=palettes[k].split(' ').map(rgba)
const noise=new Uint8Array(N),rand=rng(79022)
for(let i=0;i<N;i++)noise[i]=Math.floor(rand()*250)
// Accumulate light in coarse cells. A full river of lava costs the same
// number of drawing passes as a single ember.
const glow=make(80,36),gc=glow.getContext('2d'),glowMap=gc.createImageData(80,36)
const emission={
 [LAVA]:[24,6,1],[FIRE]:[16,4,0],[D.EMBER]:[15,2,0],[D.SPARK]:[31,27,9],
 [D.PHOENIX]:[15,4,3],[D.SKY]:[10,1,11],[D.DUST]:[13,9,1],[MIST]:[8,1,7],
 [D.PLATE]:[4,13,14],[D.CRYSTAL]:[1,7,10],[D.BLOOM]:[17,3,6],[FROST]:[2,5,8],[D.POLLEN]:[13,8,2]
}
function drawMatter(w){
 const a=w.a,k=w.time>>2
 px.fill(0)
 const lit=glowMap.data
 let luminous=false
 lit.fill(0)
 for(let i=0;i<N;i++){
   const t=a[i]
   if(t<2){
     // A falling droplet can travel two cells in a single tick. Draw its short trail.
     if(!t){
       for(let h=1;h<=3;h++){
         const u=i+W*h
         if(a[u]===WATER&&a[u-W*4]===WATER){
           px[i]=!a[u-1]?0xffffd436:!a[u+1]?0xfbef8910:i%3===0?0xfbffc12f:0xfaf78512
           break
         }
         if(a[u])break
       }
     }
     continue
   }
   const n=noise[i],above=a[i-W]===t
   let b=n%4
   const age=w.life[i]
   const hue=age&&t>=D.DYNAMO&&t<=D.LIFT?(t===D.BOILER?emission[FIRE]:emission[D.PLATE]):age&&(t===D.COPPER||t===D.IRON||t===D.BRINE)?emission[D.SPARK]:emission[t]
   if(hue){
     const u=4*((i%W/5|0)+80*(i/(5*W)|0))
     lit[u]+=hue[0];lit[u+1]+=hue[1];lit[u+2]+=hue[2];lit[u+3]=255;luminous=true
   }
   if(age&&(t===D.COPPER||t===D.BRINE||t===D.IRON)){
     px[i]=age>16?0xfffdffff:age>8?0xff76ffff:0xff27ddff;continue
   }
   if(t===D.BELT||t===D.RETURN){
     const dir=t===D.BELT?1:-1
     b=(i*dir-(k*2)-Math.abs((i/W|0)%4-2))%6===0?4:!above?3:a[i+W]===t?1:0
   }else if(t===D.SLUICE&&age){
     if(i%5){px[i]=0;continue}
     b=4
   }else if(t===D.BOILER||t===D.SLUICE||t===D.PLATE)b=age?3+(i+k)%2:!above?4:i%4?1:2
   else if(t===WATER){
     if(!above&&a[i-2*W]!==WATER&&a[i+W]!==0){px[i]=n%4===0?0xffffffff:0xfffff48a;continue}
     if(!a[i+W]&&(!above||a[i+W*2]===WATER)){
       const x=i%W,row=Math.floor(i/W),s=(row-w.time*2+x*113)%23
       b=(!a[i-1]?4:!a[i+1]?2:x%4===0?3:2)
       if(Math.abs(s)<4||n%20===0)b=Math.min(4,b+1)
       px[i]=palettes[t][b];continue
     }
     b=!a[i-1]||!a[i+1]?3:!a[i+W]?2:1
     if((n+k)%7===0)b++
     if((n+k)%13===0)b--
     if((n+k)%15===0&&a[i-W*5]!==WATER)b=4
   }else if(t===STONE)b=!above?4:a[i+W]!==STONE?0:(n%3)+1
   else if(t===WOOD)b=!above?4:i%6===0?0:((i%6)%3)+1
   else if(t===ICE)b=!above||a[i-1]!==ICE||n%7===0?4:(i+Math.floor(i/W))%10<3?2:1
   else if(t===VENT||t===LAVA||t===FIRE||t===MIST||t===STEAM)b=(n+k)%5
   else if(t===GATE)b=i%4===0?1:(n+k)%3+2
   else if(t===D.MIRROR)b=(i+(i/W|0))%3?4:1
   else if(t===D.SIEVE)b=i%3?4:0
   else if(t===D.COPPER)b=!above?4:a[i+W]!==t?0:i%8?2:1
   else if(t===D.PRISM||t===D.DUST||t===D.SKY||t===D.SPARK||t===D.EMBER||t===D.PHOENIX||t===D.ECHO)b=(n+k)%5
   else if(t===D.BLOOM)b=(n+(k>>2))%5
   else if(!above)b=4
   px[i]=palettes[t][b]
 }
 pg.putImageData(img,0,0);c.drawImage(particles,0,0,width,height)
 if(luminous){
   gc.putImageData(glowMap,0,0)
   c.save();c.imageSmoothingEnabled=true;c.globalCompositeOperation='lighter'
   c.globalAlpha=.17
   for(const [x,y] of [[0,0],[-6,0],[6,0],[0,-6],[0,6]])c.drawImage(glow,x,y,width,height)
   c.restore()
 }
}
// Render only immovable rock to this layer. Moss follows the simulation's exact top contour.
function terrain(world,realm,layer=blocks){
 c=layer.getContext('2d');c.clearRect(0,0,width,height);c.imageSmoothingEnabled=false
 random=rng(2231+world.level.id*1777)
 const a=world.a,solid=(x,y)=>x>=0&&x<width&&y>=0&&y<height&&a[(x>>1)+(y>>1)*W]===ROCK
 const tops=[],edges=[],moss=[
 ['#092538','#0c463d','#13624b','#1c8960','#48bc68','#8dde67','#c2ef74'],
 ['#181a3e','#292954','#4e3574','#8456ac','#a073df','#d69eff','#ffe4ff'],
 ['#301730','#692335','#943237','#b54f37','#ea753f','#ffb252','#ffe589']
 ][realm]
 const face=['#080f21','#10192b','#121e33','#172539','#1c3045','#243b50','#325265','#507288']
 const mask=make(width,height),m=mask.getContext('2d')
 m.fillStyle=face[0]
 for(let i=0;i<N;i++)if(a[i]===ROCK)m.fillRect((i%W)*2,Math.floor(i/W)*2,2,2)
 c.drawImage(mask,0,0);c.globalCompositeOperation='source-atop'
 // Fractured basalt courses. Finer seams and brighter facets along the exposed walls.
 for(let y=-4;y<height;){
   let h=8+int(11)
   for(let x=-13;x<width;){
     const w=9+int(26),v=2+int(6),b=int(3)+1
     let exposure=(!solid(x+w/2,y-15)||!solid(x-5,y)||!solid(x+w+4,y))?1:0
     if(!solid(x+w/2,y-5))exposure++
     const d=b+exposure,pickHeight=int(h>>1)
     const left=int(4),right=int(5)
     for(let j=0;j<h-1;j++){
       const l=Math.max(0,left-j)+Math.max(0,j-h+v),r=Math.max(0,right-j)+Math.max(0,j-h+5)
       rect(x+l,y+j,w-l-r-1,1,face[j===0?d+1:j>h-4?Math.max(d-1,0):d])
       if(j<pickHeight)rect(x+l,y+j,1+int(2),1,face[d+1])
       if(j>v)rect(x+w-r-4,y+j,3,1,face[d-1])
     }
     for(let j=0;j<8;j++)rect(x+int(w),y+int(h),int(4)+1,1,face[Math.max(0,d+int(3)-1)])
     if(!int(3)){let xx=x+int(w);for(let j=0;j<h;j++){xx+=int(3)-1;rect(xx,y+j,1,1,face[0])}}
     x+=w
   }
   y+=h
 }
 const shade=c.createLinearGradient(0,112,0,height)
 shade.addColorStop(0,'#02092130');shade.addColorStop(.58,'#02081686');shade.addColorStop(1,'#010513ef')
 c.fillStyle=shade;c.fillRect(0,0,width,height);c.globalCompositeOperation='source-over'
 for(let x=0;x<width;x++){
   for(let y=0;y<height;y+=2)if(solid(x,y)){
     if(!solid(x,y-1))tops.push([x,y])
     if(!solid(x,y+2)||!solid(x-1,y)||!solid(x+1,y))edges.push([x,y])
   }
 }
 function trailing(x,y,h){
   let u=x
   for(let k=0;k<h;k++){
     if(int(7)===0)u+=int(3)-1
     rect(u,y+k,1,1,moss[2])
     if(!int(4)){
       const d=int(2)?1:-1
       line(u,y+k,u+d*2,y+k+2,moss[2+int(2)],2)
       rect(u+d*2,y+k+2,1,2,moss[4])
     }
   }
 }
 function roots(x,y,dir,length){
   let u=x
   for(let j=0;j<length;j++){
     u+=dir*(j<6?1:int(4)===0?1:0)
     const r=Math.max(1,Math.ceil((length-j)*.09))
     rect(u-r,y+j,r*2,1,'#0b1226')
     rect(u-r+1,y+j,r,1,j>length/2?'#191933':'#35243a')
     rect(u+dir*(r-1),y+j,1,1,j%6===0?'#554044':'#352641')
     if(j<length*.55&&!int(6))trailing(u,y+j,12+int(21))
     if(j<length*.4&&!int(7))line(u,y+j,u+dir*8,y+j-5,moss[2],2)
   }
 }
 function fern(x,y,scale){
   for(let k=-3;k<=3;k++){
     const len=4+int(scale),bend=k*.28
     for(let j=0;j<len;j++){
       const yy=y-j*(1-Math.abs(bend)*j/len*.8),xx=x+(k+.1)*j/3
       rect(xx,yy,2,2,moss[2+Math.floor(2*j/len)])
       if(j%2===0)line(xx,yy,xx+Math.sign(k)*3,yy-2,moss[3+int(2)])
       if(j===len-1)rect(xx,yy-1,2,1,moss[5])
     }
   }
 }
 function cap(x,y,h,pink){
   rect(x,y-h,2,h,'#c2c5a6');rect(x+1,y-h,1,h,'#826479')
   const w=Math.ceil(h*.72)
   rect(x-w,y-h,w*2+2,2,pink?'#911749':'#0f779e')
   for(let k=0;k<w-1;k++){
     const r=rnd(Math.sqrt(w*w-k*k))
     rect(x-r+1,y-h-k,r*2,1,pink?(k<w/2?'#ed3a50':'#ff8565'):(k<w/2?'#26bfd0':'#7cfff9'))
   }
   rect(x-2,y-h-w+2,2,1,'#fff9d6');rect(x+2,y-h-1,1,1,'#ffffff')
   light(x,y-h,w*3,pink?'#fe3b3d':'#00fff2',.32)
 }
 function shards(x,y,size){
   const pal=realm===2?['#923433','#ff6b20','#ffb93a','#fff187']:realm===1?['#57337b','#ae5ff4','#d891ff','#ffe3ff']:['#193a63','#126b91','#24d0de','#8ffff5']
   for(let j=-2;j<3;j++){
     let d=j*.24,h=size*(1-Math.abs(j)*.2)+int(6),sx=x+j*4
     for(let k=0;k<h;k++){
       let wid=Math.min(3,Math.ceil((h-k)*.5))
       rect(sx+d*k-wid,y-k,2*wid,1,pal[0])
       rect(sx+d*k-wid,y-k,wid,1,pal[1])
       if(k>h/3)rect(sx+d*k-wid,y-k,1,1,pal[2])
       if(k>=h-4)rect(sx+d*k,y-k,wid,1,pal[3])
     }
   }
   light(x,y-size*.6,size*1.8,pal[2],.29)
 }
 for(const [x,y] of edges){
   if(y<height-2&&int(4)===0)rect(x-int(2),y,int(4)+1,2,face[2+int(3)])
   if(y<height-2&&int(19)===0&&!solid(x,y+2))trailing(x,y,9+int(36))
 }
 for(const [x,y] of tops){
   if(int(4)===0)fern(x,y,4+int(8))
   if(int(10)===0)trailing(x,y,8+int(22))
   const depth=4+Math.floor(2*Math.sin(x/6))+int(6)
   for(let j=depth;j>=0;j--){
     const rank=j===0?5+int(2):j<3?3+int(3):j<5?2+int(2):1+int(3)
     rect(x,y+j,1+int(3),1+int(2),moss[rank])
   }
   if(int(4)===0)rect(x,y-int(3),1,3,moss[4+int(2)])
 }
 for(const [x,y] of tops){
   if(!solid(x+8,y)||!solid(x-8,y)||world.goals.some(g=>Math.abs(x-g.x*2)<38)||world.level.wizard&&Math.abs(x-world.level.wizard[0]*2)<32)continue
   if(int(88)===0){
     cap(x,y,6+int(5),true);cap(x+7,y,4+int(3),true);cap(x-6,y,3+int(3),false)
   }else if(int(91)===0)shards(x,y,12+int(15))
   else if(int(33)===0)fern(x,y,15+int(9))
 }
 if(world.level.id===0){
   for(const [x,y,d,h] of [[32,127,1,53],[71,148,1,82],[135,164,-1,56],[256,191,-1,60],[277,199,-1,95],[529,264,1,51],[543,263,-1,75],[610,276,1,52],[682,248,1,86],[792,97,-1,98]])roots(x,y,d,h)
   for(const [x,y,h] of [[99,149,41],[112,148,31],[267,197,51],[228,194,41],[538,262,58],[753,118,68],[63,150,43],[684,246,62]])trailing(x,y,h)
   shards(22,124,29);fern(65,146,24);cap(78,146,10,true);cap(86,146,6,true)
   shards(745,114,30);shards(781,92,16);cap(710,114,13,false);cap(697,114,7,false)
   fern(680,244,22);cap(662,274,10,true);cap(672,274,6,true)
   for(const x of [675,684,689,710,714,721])trailing(x,155,int(30)+27)
   // weathered pillars
   for(const [x,y,h] of [[49,124,31],[72,146,21],[769,92,38],[733,190,27]]){
     rect(x-5,y-h,11,h,face[2]);rect(x-4,y-h,3,h,face[4])
     for(let j=0;j<h;j+=8)rect(x-5,y-j,11,1,face[1])
     rect(x-8,y-h,16,5,face[3]);rect(x-9,y-h,18,2,face[6])
     diamond(x,y-h/2,3,'#73827a');fern(x-3,y-h,7);trailing(x+6,y-h,h/2)
   }
 }
 // Small bioluminescent outcrops in the shadow of the cliff.
 if(!world.level.lab){
   for(const [x,y,dir] of [[0,309,1],[width-1,329,-1]]){
     for(let k=0;k<115;k++){
       const u=x+dir*k,v=y+Math.floor(k*.33+Math.sin(k/15)*7)
       if(!solid(u,v-22))continue
       rect(u,v,1,70,'#030b19')
       if(!int(3))fern(u,v,9+int(13))
       if(!int(23))cap(u,v,5+int(5),false)
       if(k===24)shards(u,v,26)
     }
     const g=c.createLinearGradient(0,y-36,0,height)
     g.addColorStop(0,'#04081900');g.addColorStop(1,'#010619dc')
     c.fillStyle=g;c.fillRect(x-dir*40,y-40,dir*169,130)
   }
 }
 for(const [x,y,w,h,t] of world.level.blocks){
   if(t===VENT)light(x*2+w,y*2,48,'#ff3612',.62)
   if(t===COLD)light(x*2+w,y*2,48,'#35ecff',.35)
 }
}
function source(s,t,active,preview){
 const x=s.x*2,y=s.y*2-2,b=active?colors[s.t]||'#69edff':'#83899c'
 if(active)light(x,y-9,45,b,.58)
 for(let j=0;j<3;j++){
   rect(x-18+j*2,y-11+j*4,36-j*4,5,'#0a1b31')
   rect(x-17+j*2,y-10+j*4,34-j*4,3,['#8197a2','#39526c','#97734a'][j])
   rect(x-14+j*2,y-10+j*4,25-j*4,1,j===2?'#f8c978':'#b2c7ca')
 }
 rect(x-8,y-2,16,3,'#081e42')
 rect(x-7,y,14,2,b)
 const y0=y-19+Math.sin(t*2)*1.5
 for(const m of [-1,1]){
   for(let i=0;i<5;i++){
     rect(x+m*(11+i)-2,y-9-i*3,5,4,'#102036')
     rect(x+m*(11+i)-2,y-10-i*3,4,3,i===4?'#e8b15a':'#50677c')
     rect(x+m*(11+i)-2,y-10-i*3,3,1,i===4?'#fff19b':'#abb6b1')
   }
   star(x+m*22,y-14+Math.sin(m*2+t*3)*4,1,b)
 }
 diamond(x,y0,13,'#13283b',2);diamond(x,y0,12,active?'#e5a85b':'#6b7382')
 for(let j=10;j>=0;j--)diamond(x,y0,j,'#092548',2)
 if(active){sprite(s.t||WATER,x,y0+7,15);light(x,y0,21,b,.48)}
 else if(preview){
   sprite(s.t,x,y0+7,15)
   rect(x+6,y0-14,13,13,'#221837')
   sprite('lock',x+12,y0-2,11)
 }else sprite('lock',x,y0+6,12)
}
function receiver(g,t,w,i){
 const locked=w.level.eclipse&&i>w.stage
 const x=2*g.x,y=2*g.y,ok=g.last>=g.max
 const tone=colors[g.t],bright=locked?'#ad85d9':ok?'#8dffbb':tone
 c.save()
 light(x,y-20,53,bright,ok?.46:.23)
 const r=19+Math.sin(t*3)*1.3
 for(let h=0;h<4;h++){
   const a=h*Math.PI/2+t*.42
   star(x+r*Math.cos(a),y-20+r*Math.sin(a),ok?2:1,bright)
 }
 diamond(x,y-20,18,'#071128',3);diamond(x,y-20,17,locked?'#a089ce':ok?'#96ffc5':'#e2b566',2)
 for(let j=15;j>=0;j--)diamond(x,y-20,j,'#0c1d32',2)
 sprite(g.t,x+1,y-9,21)
 const n=w.time?Math.min(g.max,g.n):0
 rect(x-31,y-2,62,5,'#060d1d');rect(x-29,y-1,58,3,'#30405a')
 rect(x-29,y-1,rnd(58*n/g.max),3,bright)
 rect(x-40,y+5,80,16,'#060e22ea')
 c.font='15px Jersey';c.fillStyle=ok?'#a4ffd0':'#fff1d5';c.textAlign='center'
 c.fillText(g.label+' '+(g.last!=null?Math.min(g.last,999)+'/':'')+g.max,x,y+17,76)
 if(w.level.eclipse&&!ok){
   rect(x+10,y-38,15,15,locked?'#24183d':'#825324')
   if(locked)sprite('lock',x+17,y-25,12)
   else{c.fillStyle='#fff0c4';c.fillText(i+1,x+17,y-26)}
 }
 if(ok){rect(x+12,y-36,14,13,'#165643');line(x+14,y-30,x+17,y-27,'#c6ffe3',2);line(x+17,y-27,x+23,y-34,'#c6ffe3',2)}
 c.restore()
}
function diagram(w,t){
 c.save()
 for(const s of w.level.sources){
   const x=s.x*2+1,col=colors[s.t]
   for(let j=0;j<6;j++){
     const y=s.t===MIST?(s.y-16)*2-(j*9+t*19)%54:(s.y+3)*2+(j*9+t*19)%54
     c.globalAlpha=.7-j*.06
     rect(x-1,y,2,4,col)
   }
 }
 c.globalAlpha=1
 if(w.level.guide&&w.moves<2){
   for(const [x,y,u,v] of w.level.guide){
     if(w.moves&&Math.abs(u-w.plan[0][2])<25||w.moves&&Math.abs(u-w.plan[0][4])<25)continue
     c.lineCap='round';c.strokeStyle='#102644b0';c.lineWidth=6;c.beginPath();c.moveTo(x*2,y*2);c.lineTo(u*2,v*2);c.stroke()
     c.lineWidth=3;c.setLineDash([2,10]);c.lineDashOffset=-(t*17%12)
     c.strokeStyle='#ffdd88';c.stroke();c.setLineDash([])
     star(u*2,v*2,5,'#fff3bb');star(x*2,y*2,5,'#fff3bb')
   }
 }
 for(const [x,y,a,b,k] of w.level.blocks)if(k===D.PLATE||k===D.SLUICE){
   const xx=x*2+a,yy=y*2
   sprite(k,xx,yy-4,21)
 }
 c.restore()
}
function target(g,t,live,done){
 const x=g.x*2,y=g.y*2+2-(g.reagent?23:0),kind=g.t,color=kind===WATER?'#a2ff4a':colors[kind]
 c.save()
 if(!live&&!done)c.globalAlpha=.62
 if(g.reagent&&done){star(x,y+4,4,'#ffe595');c.restore();return}
 if(live||done)light(x,y-12,52,color,.26+.07*Math.sin(t*3))
 rect(x-18,y-4,36,5,'#1c1b30');rect(x-17,y-5,34,2,'#fac56c');rect(x-14,y-8,28,4,'#755138')
 rect(x-16,y-9,32,2,'#fff1ac');rect(x-10,y-7,20,2,'#322535')
 diamond(x,y-5,4,'#eab65b',2);rect(x-1,y-6,3,3,color)
 const yy=y-9
 if(kind===WATER){
   const size=done?45:26+g.n/g.max*12
   sprite(16,x+1,yy,size)
   if(done){for(let j=0;j<5;j++)rect(x-7+6*Math.cos(j*1.257),yy-size+6*Math.sin(j*1.257),7,7,'#ff8493');star(x-4,yy-size+2,4,'#fff49c')}
 }else sprite(kind===SAND?'hour':kind,x,yy,25)
 if(live){
   const tip=yy-39+rnd(3*Math.sin(3*t))
   for(let k=0;k<5;k++){rect(x-6+k,tip+k,13-k*2,2,'#482935');rect(x-6+k,tip+k-1,13-k*2,1,k<2?'#fffad4':'#ffca49')}
   for(let j=0;j<13;j++){
     const age=(t*.35+j*.29)%1,dx=16*Math.sin(j*16+age)+8*Math.cos(j*92)
     c.globalAlpha=Math.sin(age*Math.PI)
     star(x+dx,yy-age*40,j%3===0?2:0,color)
   }
   c.globalAlpha=1;light(x,y-16,20,color,.38)
 }else if(!done){sprite('lock',x,yy-29,12)}
 else star(x,yy-38,3,'#fffda5')
 c.restore()
}
function mage(x,y,t){
 x=x*2;y=y*2+1
 const bob=rnd(Math.sin(t*2.6)*.75)
 for(let j=0;j<28;j++){
   const v=y-16+Math.sin(j/5+t*4)*2+j/7
   rect(x-8-j,v,1,5-j/9|0,'#9e253e');rect(x-8-j,v,1,2,'#ef4032')
 }
 sprite('mage',x,y,40+bob)
 light(x+10,y-14,19,'#ff7c13',.65);star(x+10,y-14,2,'#ffefa1')
}
const motes=Array.from({length:125},()=>[rand()*width,rand()*height,rand(),rand()])
function magic(w,t){
 const a=w.a
 for(const [u,v,k] of w.beams){
   const x=u%W*2+1,y=(u/W|0)*2+1,dx=(v%W-u%W)*2,dy=((v/W|0)-(u/W|0))*2
   const col=colors[k],wind=k===D.GALE||k===D.LIFT,water=k===D.SPRING
   const x0=Math.min(x,x+dx),y0=Math.min(y,y+dy),ww=Math.abs(dx)+1,hh=Math.abs(dy)+1
   if(!wind){
     c.save();c.globalCompositeOperation='lighter'
     rect(x0-4,y0-4,ww+8,hh+8,col+'19');rect(x0-2,y0-2,ww+4,hh+4,col+'48')
     rect(x0-1,y0-1,ww+2,hh+2,col+'88');rect(x0,y0,ww,hh,water?'#87daff':'#fff5dc')
     c.restore()
     light(x+dx,y+dy,21,col,.5);star(x+dx,y+dy,3,col)
   }
   for(let n=0;n<(wind?16:6);n++){
     const p=(n*.729+t*(wind?.85:.55))%1
     const r=(wind?10:3)*Math.sin(n*7+t*4)
     rect(x+p*dx+(dy?r:0),y+p*dy+(dx?r:0),wind&&!dy?8:2,wind&&dy?8:2,col+'dd')
   }
 }
 for(const k of D.nodes)for(let i=a.indexOf(k);i!==-1;i=a.indexOf(k,i+1)){
   const x=i%W*2+1,y=(i/W|0)*2+1,col=colors[k]
   light(x,y,25,col,.42);diamond(x,y,10,'#091322',2);diamond(x,y,9,col)
   sprite(k,x,y+6,13)
   if(k===D.MAGNET||k===D.VOID)for(let h=0;h<8;h++){
     const p=(h*.13+t*.36)%1,r=13+48*(1-p),z=h*4.71+t
     rect(x+r*Math.cos(z),y+r*Math.sin(z),2,2,col+'ab')
   }
 }
 // Sparks mark the exact column where rising Aether can catch Ember heat.
 let coals=0
 for(let i=a.indexOf(D.EMBER);i!==-1&&coals<44;i=a.indexOf(D.EMBER,i+1)){
   if(!a[i+W]||a[i-W]||i%3)continue
   let head=1
   while(head<10&&i>(head+1)*W&&!a[i-(head+1)*W])head++
   const x=i%W*2+1,y=(i/W|0)*2
   const age=(t*1.3+i*.391)%1
   if(coals++%3===0)light(x,y-3,19,'#ff571c',.38)
   rect(x+Math.sin(i+t*6)*1.5,y-2-age*(head*2-2),2,age<.5?3:1,age<.3?'#fff9b0':age<.74?'#ffbd4a':'#ff7642')
 }
 // Adjacent hot cells form a single flock. Draw its leading edge with
 // separate wing beats so stacked grains cannot blow out the highlights.
 const flock=[]
 for(let i=a.indexOf(D.PHOENIX);i>=0&&flock.length<9;i=a.indexOf(D.PHOENIX,i+1)){
   if(a[i+1]===D.PHOENIX)continue
   const x=i%W*2+1,y=(i/W|0)*2+1
   if(!flock.some(b=>Math.abs(b.x-x)<51&&Math.abs(b.y-y)<26))flock.push({x,y})
 }
 let drawn=0
 for(let i=a.indexOf(D.BLOOM);i>=0&&drawn<95;i=a.indexOf(D.BLOOM,i+1)){
   if(a[i-1]===D.BLOOM||a[i-W]===D.BLOOM)continue
   const x=i%W*2,y=(i/W|0)*2
   light(x,y,12,'#ff77ba',.25);sprite(D.BLOOM,x,y+5,9)
   drawn++
 }
 c.save()
 for(const {i,t:k,at} of w.effects){
   const p=(w.time-at)/24,x=i%W*2,y=(i/W|0)*2,col=colors[k]
   c.globalAlpha=1-p
   if(k===D.PHOENIX)continue
   if(k!==D.IRON&&k!==D.COPPER)light(x,y,12,col,.36)
   const angle=i*38.39
   star(x+Math.cos(angle)*17*p,y+Math.sin(angle)*17*p-7*p,p<.45?2:1,col)
 }
 c.restore()
 for(let k=0;k<flock.length;k++){
   const {x,y}=flock[k],phase=(w.time+5*k)%28
   const bob=Math.sin(phase*Math.PI/14)*2
   light(x,y,38,'#ff5930',.4)
   for(let n=0;n<20;n++){
     const dx=3*n,dy=Math.sin(phase*.23-n*.65)*n*.32
     rect(x-dx,y+dy,3,n<6?3:1,n<5?'#fffab1':n<11?'#fe8775':'#fa729977')
     if(n%3===2)star(x-dx,y-dy*1.4,1,'#ffe092')
   }
   sprite('firewing'+[0,1,2,1][Math.floor(phase/7)],x-6,y+18+bob,34)
 }
}
function spell(s,t,preview=false){
 const p=D.powers[s.kind],age=p.duration-s.left,col=s.error?'#ff8273':p.color
 const x=2*s.x+1,y=2*s.y+1,u=2*s.u+1,v=2*s.v+1
 const dist=Math.max(1,Math.hypot(u-x,v-y)),dx=(u-x)/dist,dy=(v-y)/dist
 const alpha=preview?.86:Math.min(1,s.left/30)
 c.save();c.globalAlpha=alpha
 function ring(a,b,r,color,dashed=false){
   c.save();c.strokeStyle=color;c.lineWidth=1.4
   if(dashed){c.setLineDash([4,5]);c.lineDashOffset=-t*14}
   c.beginPath();c.arc(rnd(a),rnd(b),r,0,Math.PI*2);c.stroke();c.restore()
 }
 if(preview)star(x,y,5,col)
 if(s.kind==='sun'){
   const r=preview?92:Math.min(92,age*4)
   light(x,y,r+14,'#ff6921',preview?.18:.5)
   ring(x,y,r,col,preview)
   if(!preview)ring(x,y,r*.89,'#fff5bc')
   for(let n=0;n<42;n++){
     const a=n*2.4,m=r*(preview?1:.71+.4*((n*7)%23)/23)
     const px=x+Math.sin(a)*m,py=y+Math.cos(a)*m
     if(n%4===0)star(px,py,3,'#fff3a3')
     else rect(px,py,2,2,col)
   }
 }else{
   if(s.kind==='wind'){
     for(const sign of [-1,1])line(x-dy*22*sign,y+dx*22*sign,u-dy*22*sign,v+dx*22*sign,col+'68')
     for(let j=0;j<42;j++){
       const f=(j*.618+t*.73)%1,m=19*Math.sin(t*4+j*52)
       const a=x+f*dx*dist-dy*m,b=y+f*dy*dist+dx*m
       line(a,b,a+dx*8,b+dy*8,j%4===0?'#d5fffd':col+'8c')
     }
     light(x,y,42,col,.31);diamond(x,y,10,col,2)
     if(s.bolt&&s.end){
       c.save();c.globalAlpha=s.bolt/24
       const ax=s.origin.x*2,ay=s.origin.y*2,bx=s.end.x*2,by=s.end.y*2
       let a=ax,b=ay
       for(let j=1;j<=21;j++){
         const k=j===21?0:Math.sin(j*925+Math.floor(t*22))*6
         const u=ax+(bx-ax)*j/21-dy*k,v=ay+(by-ay)*j/21+dx*k
         line(a-2,b-2,u-2,v-2,'#c599ff77',5);line(a,b,u,v,'#fffebc',2)
         if(j%3===1)star(u,v,3,'#ffffff')
         a=u;b=v
       }
       light(bx,by,45,'#fff995',.85);c.restore()
     }
   }else{
     for(const [a,b,color] of [[x,y,'#72f7ff'],[u,v,colors[s.infusion]||'#ff99f5']]){
       light(a,b,43,color,.47)
       ring(a,b,14,color);ring(a,b,18,color,true)
       for(let j=0;j<14;j++){
         const angle=t*(a===x?-3:3)+j*.45
         star(a+Math.sin(angle)*16,b+Math.cos(angle)*16,j%4?1:3,j%2?color:'#fff8de')
       }
     }
   }
   if(s.infusion)sprite(s.infusion,u,v-20,16)
   if(preview){
     c.save();c.strokeStyle=col;c.lineWidth=2;c.setLineDash([5,6]);c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();c.restore()
   }
   const f=preview?1:.62,ex=x+(u-x)*f,ey=y+(v-y)*f
   for(const sign of [-1,1])line(ex,ey,ex-11*dx+7*dy*sign,ey-11*dy-7*dx*sign,col,2)
 }
 c.restore()
}
function bridgeGuide(t){
 const p=t*0.32%1,f=Math.min(1,p*1.55),x=280+f*252,y=193+f*65
 c.save();c.globalAlpha=.77+.15*Math.sin(t*4)
 c.setLineDash([4,7]);c.lineDashOffset=-t*6
 c.lineWidth=2;c.strokeStyle='#ffdf94'
 c.beginPath();c.moveTo(280,193);c.lineTo(532,258);c.stroke();c.setLineDash([])
 for(const [a,b] of [[280,193],[532,258]]){
   diamond(a,b,6,'#2d1b11',3);diamond(a,b,6,'#fff1b7',1)
 }
 light(x,y,18,'#ffc544',.68);star(x,y,4,'#fffbe3')
 c.restore()
}
function celebration(w,t){
 const g=w.goals.at(-1);if(!g)return
 const dt=t-w.cleared
 if(!(dt>=0&&dt<1.2))return
 const x=g.x*2,y=g.y*2-12
 c.save();c.globalAlpha=Math.max(0,1-dt*.9)
 light(x,y,80+60*dt,'#ffc04d',.42)
 for(let i=0;i<75;i++){
   const a=2.4*i,d=(80+(i%17)*12)*dt
   star(x+Math.cos(a)*d,y+Math.sin(a)*d-155*dt+190*dt*dt,i%4===0?3:1,i%2?'#ffda75':colors[g.t])
 }
 c.restore()
}
// A pixel moon crosses the sun as each relay comes online.
function eclipse(w,t){
 const x=[710,691,90,91,384,694,216][w.level.id-45],y=[176,142,139,113,140,125,115][w.level.id-45]
 const phase=Math.min(3,w.stage),r=25,offset=[-19,-11,-5,0][phase]
 c.save()
 // The field is taller in portrait. Keep the disk round in screen space.
 const ratio=c.canvas.clientWidth*height/(c.canvas.clientHeight*width)
 if(ratio>0&&Number.isFinite(ratio)){c.translate(x,y);c.scale(Math.min(1,1/ratio),Math.min(1,ratio));c.translate(-x,-y)}
 c.globalAlpha=.64
 light(x,y,105,'#b359ff',.36)
 light(x,y,63,'#ff765a',.66)
 for(let k=0;k<24;k++){
   const a=k*Math.PI/12+t*.035,d=32+(k%3?3:10)+Math.sin(t*2+k*4)*2
   line(x+Math.cos(a)*28,y+Math.sin(a)*28,x+Math.cos(a)*d,y+Math.sin(a)*d,k%3?'#ff9a585a':'#ffd378a5')
 }
 for(let i=-r;i<=r;i++){
   const u=Math.round(Math.sqrt(r*r-i*i))
   rect(x-u-1,y+i,2*u+3,1,'#ffe791')
   rect(x-u,y+i,2*u+1,1,'#ffa556')
 }
 for(let i=-r+1;i<r;i++){
   const u=Math.round(Math.sqrt((r-1)**2-i*i))
   rect(x+offset-u,y+i,u*2+1,1,i<13?'#0b0f29':'#181332')
 }
 const a=.55+Math.sin(t)*.1
 star(x+Math.cos(a)*r,y+Math.sin(a)*r,phase===3?7:4,'#fffdeb')
 c.restore()
}
function draw(ctx,w,t,brush,preview,guide,layer=blocks){
 c=ctx;c.imageSmoothingEnabled=false;c.clearRect(0,0,width,height)
 for(const [x0,y0,k,p] of motes){
   const x=x0+Math.sin(t*.55+p*43)*9,y=(y0-t*(2+k*6)%height+height)%height
   const glow=Math.sin(t*1.8+x0)*.4+.53
   c.globalAlpha=glow
   const col=k>.25?'#ffdc6d':'#77ffea'
   if(p>.78)light(x,y,7,col,.63)
   rect(x,y,p>.65?2:1,p>.65?2:1,col)
   if(glow>.87&&p>.88)star(x,y,2,'#ffef91')
 }
 c.globalAlpha=1
 if(w.level.eclipse)eclipse(w,t)
 c.drawImage(layer,0,0)
 const l=w.level
 for(const [x,y,a,b] of l.wards){
   rect(x*2,y*2,a*2,b*2,'#b65aff1a')
   c.strokeStyle='#e9b8ffb8';c.setLineDash([4,3]);c.lineDashOffset=-(t*5%7);c.strokeRect(2*x+.5,2*y+.5,a*2,b*2);c.setLineDash([])
   for(let j=0;j<4;j++)diamond(2*x+(j%2)*2*a,2*y+(j>>1)*2*b,3,'#f2ceff')
 }
 drawMatter(w)
 if(l.machine&&!w.time){
   const {wire}=D.connections(w)
   for(let j=0;j<wire.length;j++){
     const i=wire[j]
     if(w.a[i]===D.COPPER&&(j-Math.floor(t*108))%24===0)rect(i%W*2,(i/W|0)*2,2,2,'#fffab9')
   }
   diagram(w,t)
 }
 magic(w,t)
 for(const s of l.sources){
   const active=w.stage>=s.start&&w.stage<s.until
   source(s,t,active,l.eclipse)
   if(active&&s.t===WATER){
     let v=s.y+1
     while(v<H&&(!w.a[v*W+s.x]||w.a[v*W+s.x]===WATER))v++
     if(v<H&&v>s.y+6&&w.a[(v-2)*W+s.x]===WATER){
       light(s.x*2,2*v-7,29,'#109fff',.48)
       for(let j=0;j<19;j++){
         const z=(t*2.4+j*.193)%1
         const dx=(j%2?1:-1)*(3+z*(6+j*.75))
         const dy=Math.sin(z*Math.PI)*(4+j%8)
         rect(s.x*2+dx,v*2-8-dy,1+j%2,2,j%2?'#65e2ff':'#ddffff')
       }
     }
   }
 }
 if(l.wizard)mage(...l.wizard,t)
 for(const [x,y,u,z] of l.portals)for(const [a,b,col] of [[x,y,'#6fffff'],[u,z,'#ff70c8']]){
   light(2*a,2*b,24,col,.52)
   c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.ellipse(2*a,2*b,13,4,0,0,Math.PI*2);c.stroke();c.lineWidth=1
   star(2*a+Math.sin(t*3)*13,2*b+Math.cos(t*3)*4,2,'#fff')
 }
 for(const [x,y,a,b,s] of l.gates)if(w.stage<s){
   const u=2*x+a,v=2*y+b
   light(u,v,27,'#ff9423',.6);diamond(u,v,11,'#fee389',2)
   rect(u-7,v-7,15,15,'#2a202b');c.font='17px Jersey';c.fillStyle='#ffdc70';c.textAlign='center';c.fillText(s,u+.5,v+5)
 }
 for(const g of w.danger){
   const x=2*g.x,y=g.y*2
   light(x,y-5,34,'#fa062c',.45)
   for(let d=-g.w*2;d<g.w*2;d+=7)for(let j=0;j<6;j++)rect(x+d+j*.5,y-j*2,6-j,2,j<3?'#c52847':'#ff6e68')
   rect(x-g.w*2,y,4*g.w,4,'#421023');rect(x-2*g.w,y,4*g.w*g.n/g.max|0,4,'#ff2830')
   sprite(4,x,y-15,12);line(x-6,y-14,x+6,y-27,'#ff4543',2)
 }
 if(l.machine)for(let i=0;i<w.goals.length;i++)receiver(w.goals[i],t,w,i)
 else for(let i=0;i<w.goals.length;i++)target(w.goals[i],t,i===w.stage,i<w.stage)
 for(const s of w.casts)spell(s,t)
 if(preview)spell(preview,t,true)
 if(guide)bridgeGuide(t)
 if(w.won)celebration(w,t)
 if(brush){
   const {x,y,r,type}=brush,blocked=w.ward[x+y*W]
   if(brush.anchor){
     const a=brush.anchor
     const [sx,sy,ex,ey]=l.machine?D.align(w,type,a.x,a.y,x,y,r):[a.x,a.y,x,y]
     const x0=2*sx+1,y0=2*sy+1
     c.strokeStyle=(colors[type]||'#ff9382')+'be';c.lineWidth=4*r;c.beginPath();c.moveTo(x0,y0);c.lineTo(ex*2+1,ey*2+1);c.stroke()
     star(x0,y0,3,'#fff3bf')
   }
   c.beginPath();c.arc(2*x+1,2*y+1,r*2+2,0,Math.PI*2)
   c.strokeStyle='#071629';c.lineWidth=2;c.stroke();c.lineWidth=1;c.strokeStyle=blocked?'#e7aaff':colors[type]||'#ff9382';c.stroke()
   if(blocked)sprite('lock',2*x+1,2*y-7,12)
   else star(2*x+1,2*y+1,1,'#fff')
 }
}
// A preview has its own world and terrain layer. Looking ahead cannot
// advance an active stream or paint a future cliff into the real room.
function miniature(l,run,d){
 const biome=l.machine?l.biome:D.realm(d)
 const w=new D.World(l,l.kit||run.inventory,l.kit?{}:run.bonuses,l.machine?137+l.id:run.seed+d*181)
 const surface=make(width,height),layer=make(width,height)
 terrain(w,biome,layer)
 if(!l.machine)for(let j=0;j<185;j++)w.step()
 draw(surface.getContext('2d'),w,0,null,null,false,layer)
 surface.className=['grove','vault','forge'][biome]
 surface.setAttribute('aria-label',l.title+' starting layout')
 return surface
}
Object.assign(D,{draw,terrain,miniature})
})(globalThis.Dust)
