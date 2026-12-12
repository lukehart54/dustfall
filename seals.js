(function(D){
'use strict'
// The scramble is the inverse of a legal sequence using this run's elements.
// This also gives us an exact, progressively revealable solution without search.
const patterns={
 [D.STONE]:['center & four neighbors',0,1,-1,'u','d'],
 [D.SAND]:['downward fan',0,'d','dl','dr'],
 [D.WATER]:['entire row','row'],
 [D.FIRE]:['upward fan',0,'u','ul','ur'],
 [D.OIL]:['downward diagonal','diag'],
 [D.FROST]:['center & four diagonals',0,'ul','ur','dl','dr'],
 [D.ACID]:['center and right',0,1],
 [D.SPORE]:['all eight neighbors',1,-1,'u','d','ul','ur','dl','dr'],
 [D.MIST]:['entire column','col'],
 [D.LAVA]:['two by two block',0,1,'d','dr']
}
function area(t,i,size){
 const x=i%size,y=Math.floor(i/size),cells=[]
 for(let j=0;j<size**2;j++){
   const dx=j%size-x,dy=Math.floor(j/size)-y
   const tag=(dy<0?'u':dy>0?'d':'')+(dx<0?'l':dx>0?'r':'')
   const p=patterns[t]
   if((p.includes('row')&&!dy)||(p.includes('col')&&!dx)||(p.includes('diag')&&dx===dy)||
     (Math.abs(dx)<=1&&Math.abs(dy)<=1&&p.includes(dy?tag:dx)))cells.push(j)
 }
 return cells
}
function seal(seed,depth,inventory){
 const size=depth===2?3:depth===5?4:5,mod=depth===2?2:3
 const random=D.rng(seed^(depth*50263)),cells=Array(size*size).fill(0),moves=[]
 const types=D.shuffle(inventory,random).slice(0,size-1)
 if(!types.some(t=>D.rares.includes(t)))types[0]=inventory.at(-1)
 const cost=[0,0,0,4,7,11][size],stock={}
 for(let i=0;i<cost;i++){
   const t=types[i%types.length]
   let index,group,attempt=0
   do{
     index=Math.floor(random()*size*size)
     group=area(t,index,size)
     attempt++
   }while(attempt<50&&(group.length<2||moves.some(m=>m.t===t&&String(area(t,m.index,size))===String(group))))
   for(const cell of group)cells[cell]=(cells[cell]+1)%mod
   moves.push({t,index});stock[t]=(stock[t]||0)+1
 }
 if(!cells.some(Boolean)){
   const t=types[0],index=0
   for(const cell of area(t,index,size))cells[cell]=1
   moves.push({t,index});stock[t]++
 }
 return {size,mod,cells,types,moves,stock}
}
Object.assign(D,{area,patterns,seal})
})(globalThis.Dust)
