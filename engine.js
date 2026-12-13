/* Dustfall • fixed-step cellular automaton. All coordinates are grid cells. */
(function (root) {
'use strict'
const W=400,H=180,N=W*H
const [AIR,ROCK,STONE,SAND,WATER,FIRE,STEAM,WOOD,ICE,GLASS,VENT,COLD,GATE,OIL,FROST,ACID,SPORE,VINE,MIST,LAVA,SALT,BRINE,SNOW,SKY,DUST,CLOUD,GALE,SPARK,COPPER,WET,MAGNET,IRON,VOID,SIEVE,ECHO,SPRING,RAY,MIRROR,PRISM,SPONGE,NECTAR,POLLEN,BLOOM,EMBER,AMBER,PHOENIX,SKYSEED,CRYSTAL,DYNAMO,PLATE,BOILER,SLUICE,LIFT,BELT,RETURN] = Array.from({length:55},(_,i)=>i)
const names=['Air','Bedrock','Stone','Sand','Water','Fire','Steam','Timber','Ice','Glass','Vent','Rime','Gate','Oil','Frost','Acid','Spore','Vine','Aether','Lava']
const colors=['','#17273e','#b6c5dc','#ffce65','#5fd5ff','#ff8952','#e2f8ff','#dd9457','#79ecff','#b5ffd9','#ff704a','#7ed6ff','#fcc863','#c194ff','#8ffaff','#bcfb54','#94eb6f','#81d97e','#ff9ced','#ff642f']
const base=[STONE,SAND,WATER,FIRE], rares=[OIL,FROST,ACID,SPORE,MIST,LAVA]
const supply=[0,0,860,580,48,100,0,0,0,0,0,0,0,320,110,126,140,0,180,85]
const info={
  2:'Draw solid ramps anywhere. Right-click or use the eraser to reclaim stone. Thin lines go further.',
  3:'Piles on slopes and sinks through water. Fire fuses loose grains into solid glass.',
  4:'Flows downhill. Feed seedlings or vaporize it on a hot vent. The blue springs flow forever.',
  5:'Rises and fades. Burns timber, vines and oil, melts ice, and boils water into steam.',
  6:'Water vapor rises along ceilings. Feed cloud shrines, or cool it against blue rime to make rain.',
  7:'Burn one end with fire. The flame travels through connected timber, even into a ward.',
  8:'Frozen water blocks the flow until it touches heat. Fire and hot vents melt it.',
  9:'Fire hardens sand into a fixed wall. Acid eats through glass.',
  10:'A permanent heat source. Water turns to steam here. Timber and oil catch fire.',
  11:'A cold blue surface. Touch it with steam to condense droplets.',
  12:'A gold barrier. Finish the numbered objective to dissolve its matching gate.',
  13:'Floats on water, runs down slopes and carries fire into places your brush cannot reach.',
  14:'Flash-freeze a whole stream. Chill steam into falling snow or trap Aether in a cloud. Mix with Spore to grow crystal spires.',
  15:'Corrodes timber, ice, plants, stone, sand and glass. Water dilutes it. Bedrock is immune.',
  16:'Drop into water to grow a branching canopy. Its flowers shed pollen, even inside a ward. Aether grows hanging gardens.',
  17:'Living trellis. Spread spores in a stream to grow it. Fire burns it away.',
  18:'Paint at the waterline to lift a pink tide. Raise sand as stardust or catch fire to hatch a phoenix.',
  19:'Heavy molten rock. A lasting source of heat. On contact with water it releases steam and sets into glass.'
}
function rng(seed) {
  let s=seed|0
  return ()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296}
}
function shuffle(items,rand) {
  const a=items.slice()
  for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
}
const liquid=t=>t===WATER||t===OIL||t===ACID||t===LAVA||t===BRINE||t===NECTAR
const gas=t=>t===FIRE||t===STEAM||t===MIST||t===SKY||t===DUST||t===PHOENIX||t===SKYSEED
const fuel=t=>t===WOOD||t===VINE||t===OIL||t===SPORE||t===BLOOM||t===SPONGE||t===POLLEN
const soluble=t=>fuel(t)||t===ICE||t===STONE||t===SAND||t===GLASS
const neighbors=[-1,1,-W,W]
class World{
  constructor(level,inventory=base,bonuses={},seed=1){
    this.level=level
    this.a=new Uint8Array(N)
    this.life=new Uint16Array(N)
    this.flow=new Int8Array(N)
    this.visited=new Uint8Array(N)
    this.ward=new Uint8Array(N)
    this.seed=seed|0
    this.time=0
    this.goals=level.goals.map(g=>({...g,n:0}))
    this.danger=level.traps.map(t=>({...t,n:0,max:t.max+(bonuses.shield||0)}))
    this.stage=0
    this.stock={}
    for(const t of inventory)this.stock[t]=level.lab?Infinity:(level.stock[t]??supply[t])+(bonuses[t]||0)
    for(const [x,y,w,h,t] of level.blocks)this.rect(x,y,w,h,t)
    for(const [x,y,w,h] of level.wards)this.rect(x,y,w,h,1,this.ward)
    for(const [x,y,w,h] of level.gates)this.rect(x,y,w,h,GATE)
    if(level.machine){
      this.fixed=this.a.slice()
      this.beats=0;this.bestBeats=0;this.plan=[]
    }
    this.fulfilled=false
    this.casts=[];this.charges={...level.charges};this.moves=0
    if(level.lab)this.charges={wind:Infinity,sun:Infinity,gate:Infinity}
    this.lost=false
    this.effects=[];this.beams=[];this.found=new Set()
  }
  random(){
    let s=this.seed;s^=s<<13;s^=s>>>17;s^=s<<5;this.seed=s
    return s>>>0
  }
  get won(){return !this.level.lab && this.stage===this.goals.length}
  rect(x,y,w,h,t,a=this.a){
    for(let j=Math.max(y,0);j<Math.min(y+h,H);j++)a.fill(t,j*W+Math.max(0,x),j*W+Math.min(x+w,W))
  }
  snapshot(){
    return {...(this.fixed?{beats:this.beats,bestBeats:this.bestBeats,plan:this.plan.slice()}:{}),a:this.a.slice(),life:this.life.slice(),flow:this.flow.slice(),seed:this.seed,time:this.time,
      fulfilled:this.fulfilled,moves:this.moves,casts:this.casts.map(c=>({...c})),charges:{...this.charges},
      goals:this.goals.map(g=>({...g})),danger:this.danger.map(g=>({...g})),stage:this.stage,stock:{...this.stock},lost:this.lost}
  }
  restore(s){Object.assign(this,s);this.effects=[];this.beams=[]}
  set(i,t,age=0,dir=0){
    this.a[i]=t;this.life[i]=age;this.flow[i]=dir;this.visited[i]=1
  }
  paint(x,y,t,r){
    if((t===MIST||t===FROST)&&this.casts.length&&this.stock[t]>0&&!this.ward[y*W+x]){
      // Let a brush prime even a completely full Waygate inlet. Ordinary
      // particles can also drift into the inlet and change it while running.
      for(const s of this.casts)if(s.kind==='gate'&&(x-s.x)**2+(y-s.y)**2<=s.r*s.r){
        if(s.infusion===t)return 0
        s.infusion=t;this.stock[t]--;this.flash(s.x+s.y*W,t)
        return 1
      }
    }
    if(root.Dust.nodes.has(t)){
      // Spaced, single-cell anchors keep fields stable even with a large brush.
      if(x<4||x>W-5||y<4||y>H-5)return 0
      for(let v=y-6;v<=y+6;v++)for(let u=x-6;u<=x+6;u++)if(this.a[v*W+u]===t)return 0
      r=0
    }
    let changed=0
    const k=Math.ceil(r)
    for(let yy=Math.max(1,y-k);yy<=Math.min(y+k,H-2);yy++)
    for(let xx=Math.max(1,x-k);xx<=Math.min(x+k,W-2);xx++){
      const i=yy*W+xx,b=this.a[i]
      if((xx-x)**2+(yy-y)**2>r*r||this.ward[i])continue
      if(!t){
        if(this.fixed){
          if(b&&!this.fixed[i]){this.set(i,AIR);this.stock[b]++;changed++}
        }else if(b===STONE||this.level.lab&&b!==ROCK&&b){
          this.set(i,AIR);changed++
          if(b===STONE)this.stock[STONE]++
        }
      }else if(this.stock[t]>0 && (!b || !this.fixed&&((t===STONE&&(liquid(b)||gas(b))) || (b===STEAM && t!==STEAM)))){
        this.set(i,t,t===FIRE?62+this.random()%45:t===MIST?220:t===SPARK?75:t===POLLEN?320:0)
        this.stock[t]--;changed++
      }
    }
    return changed
  }
  move(i,j,dir){
    const a=this.a,f=this.flow,l=this.life
    const b=a[j],age=l[j],d=f[j]
    a[j]=a[i];l[j]=l[i];f[j]=dir
    a[i]=b;l[i]=age;f[i]=d;this.visited[j]=1
  }
  earn(t){if(t===this.level.contract)this.fulfilled=true}
  countReaction(i,reagent){
    this.earn(reagent)
    const g=this.goals[this.stage]
    if(g?.reagent===reagent&&g.n<g.max&&Math.abs(i%W-g.x)<=g.w&&Math.floor(i/W)<=g.y&&Math.floor(i/W)>=g.y-g.h)g.n++
  }
  react(i,t){
    const a=this.a
    if((t===ICE||t===VINE||t>=SALT)&&this.special(i,t))return true
    if(t===ICE||t===VINE)return true
    if(t>=SALT)return false
    if(t===MIST){
      // Aether catches the updraft directly above hot coals. Even a thin
      // solid or liquid barrier cuts the plume off.
      for(let j=i+W;j<=i+10*W&&j<N;j+=W){
        if(a[j]===EMBER){this.hatch(i);return true}
        if(a[j])break
      }
    }
    const start=this.random()&3
    for(let n=0;n<4;n++){
      const j=i+neighbors[(start+n)&3],b=a[j]
      if(!b||b===t)continue
      if(t===SPORE&&(b===MIST||b===FROST)||b===SPORE&&(t===MIST||t===FROST)){
        const floating=t===MIST||b===MIST
        this.set(j,AIR);this.create(i,floating?SKYSEED:CRYSTAL,floating?260:50);return true
      }
      if(t===FIRE||t===LAVA){
        if(b===MIST){this.hatch(j);return true}
        if(b===NECTAR){this.earn(NECTAR);this.create(j,AMBER);return true}
        if(fuel(b)){
          if(b===OIL)this.countReaction(j,OIL)
          this.set(j,FIRE,65+this.random()%52)
          if(t===FIRE)this.life[i]=Math.max(15,this.life[i])
        }else if(b===ICE||b===CRYSTAL||b===FROST||b===WATER){
          this.set(j,b===WATER?STEAM:WATER,b===WATER?500:0)
          if(t===LAVA&&b===WATER)this.earn(LAVA)
          this.set(i,t===LAVA?GLASS:AIR);return true
        }else if(b===SAND)this.set(j,GLASS)
      }else if(t===WATER && b===VENT){
        this.set(i,STEAM,520);return true
      }else if((t===OIL||t===SPORE)&&b===VENT){
        this.set(i,FIRE,90);return true
      }else if(t===STEAM&&(b===COLD||b===ICE)){
        this.set(i,WATER);return true
      }else if(t===FROST){
        if(b===WATER||b===SKY){this.earn(FROST);this.create(j,ICE,95);this.set(i,ICE,95);return true}
        if(b===CLOUD){this.set(i,SNOW);this.create(j,SNOW);return true}
        if(b===STEAM){this.create(j,SNOW);this.set(i,SNOW);return true}
        if(b===MIST){this.create(j,CLOUD);this.set(i,AIR);return true}
      }else if(t===MIST){
        if(b===WATER||b===SAND){
          if(b===SAND)this.earn(MIST)
          const result=b===WATER?SKY:DUST
          this.create(j,result,145);this.set(i,result,145);return true
        }
        if(b===FIRE||b===LAVA||b===EMBER){this.hatch(i);return true}
        if(b===FROST){this.create(i,CLOUD);this.set(j,AIR);return true}
      }else if(t===SPORE&&(b===WATER||b===NECTAR||b===WET)){
        if(b!==WET)this.set(j,VINE)
        this.earn(SPORE);this.create(i,VINE,b===NECTAR?100:68)
        return true
      }else if(t===ACID && (soluble(b)||b===WATER||b===COPPER||b===AMBER||b===IRON||b===WET)){
        if(b===GLASS)this.countReaction(j,ACID)
        if(b!==WATER)this.set(j,AIR)
        if(b===WATER||++this.life[i]>=4){this.set(i,AIR);return true}
        return true
      }
    }
    return false
  }
  fall(i,t){
    const a=this.a,down=i+W,b=a[down]
    if(b===BELT||b===RETURN){
      const dir=b===BELT?1:-1
      // Follow a conveyor over single-cell steps and eject off its end.
      let j=i
      for(let n=0;n<2;n++){
        let q=j+dir
        if(a[q]===b&&!a[j-W])q-=W
        if(a[q]||q<W||q%W===0||q%W===W-1)break
        j=q
        if(a[j+W]!==b)break
      }
      if(j!==i){this.move(i,j,dir);return}
    }
    if(b===SLUICE&&this.life[down]){
      let j=down
      while(a[j]===SLUICE&&this.life[j])j+=W
      if(j<N-W&&!a[j]){this.move(i,j,0);return}
    }
    if(b===SIEVE&&liquid(t)){
      let j=down
      while(a[j]===SIEVE)j+=W
      if(j<N-W&&!a[j]){this.move(i,j,0);return}
    }
    if(!b||gas(b)){
      const far=down+W
      // A fast fall crosses two cells. Stop on the light path so the
      // next trace can hit the grain regardless of its starting row.
      this.move(i,!b&&!a[far]&&t!==LAVA&&!this.rayPath?.[down]?far:down,this.flow[i])
      return
    }
    if(liquid(b)&&(t===SAND||t===LAVA||t===IRON||t===FROST||b===OIL&&t!==OIL)){
      this.move(i,down,0);return
    }
    const fluid=liquid(t)
    let d=this.flow[i] || ((this.random()&1)?1:-1)
    if(!a[down+d]&&(!a[i+d]||fluid&&liquid(a[i+d]))){this.move(i,down+d,fluid?d:0);return}
    if(!a[down-d]&&(!a[i-d]||fluid&&liquid(a[i-d]))){this.move(i,down-d,fluid?-d:0);return}
    if(!fluid)return
    if(a[i+d])d=-d
    if(!a[i+d]){
      let j=i+d
      if(t!==LAVA&&!a[j+d]&&a[j+W])j+=d
      this.move(i,j,d)
    }
  }
  rise(i,t){
    const a=this.a
    if(this.life[i]===0||--this.life[i]===0){
      this.set(i,AIR);return
    }
    if(t===FIRE && (this.random()&3)!==0)return
    const d=this.flow[i]||((this.random()&1)?1:-1)
    let j=i-W
    if(t!==FIRE&&a[j]===WATER){this.move(i,j,0);return}
    if(!a[j]){
      if((this.random()&7)===0&&!a[j+d]&&!a[i+d])j+=d
      this.move(i,j,0);return
    }
    if(!a[i+d]&&!a[j+d])this.move(i,j+d,d)
    else if(!a[i-d]&&!a[j-d])this.move(i,j-d,-d)
    else if(!a[i+d])this.move(i,i+d,d)
    else if(!a[i-d])this.move(i,i-d,-d)
  }
  collect(g){
    if(g.event)return g.n>=g.max
    const x0=Math.max(1,g.x-g.w),x1=Math.min(W-2,g.x+g.w)
    for(let y=g.y-g.h;y<=g.y&&g.n<g.max;y++)for(let x=x0;x<=x1&&g.n<g.max;x++){
      const i=y*W+x
      if(this.a[i]!==g.t)continue
      // Leave growing tips and the original Echo sample in place.
      if((g.t===VINE||g.t===CRYSTAL)&&this.life[i]||g.reagent===ECHO&&!this.life[i])continue
      g.n++;this.set(i,AIR)
    }
    return g.n>=g.max
  }
  step(){
    if(this.won||this.lost)return
    const l=this.level,a=this.a,v=this.visited
    this.time++;v.fill(0)
    if(this.casts.length)this.magicStep()
    this.fields()
    for(const s of l.sources){
      if(this.stage<(s.start||0)||this.stage>=(s.until??Infinity))continue
      if(s.period && this.time%s.period)continue
      for(let x=-s.r;x<=s.r;x++){
        const i=s.y*W+s.x+x
        if(!a[i]&&(Math.abs(x)<s.r||this.random()%3))this.set(i,s.t,s.t===STEAM?500:s.t===MIST?210:0,s.d||0)
      }
    }
    for(const [x,y,w,h] of l.drains)this.rect(x,y,w,h,AIR)
    for(const [x,y,u,z] of l.portals){
      for(let k=-5;k<=5;k++){
        const i=x+k+y*W,j=u+k+z*W
        if(a[i]&&!a[j]&&(liquid(a[i])||gas(a[i])||a[i]===SAND||a[i]===IRON||a[i]===SALT))this.move(i,j,0)
      }
    }
    // Alternating scan order removes the persistent bias of a left-to-right fluid sweep.
    for(let y=H-2;y>0;y--){
      const d=(this.random()&1)?1:-1,end=y*W+(d>0?W-1:0)
      for(let i=y*W+(d>0?1:W-2);i!==end;i+=d){
        const t=a[i]
        if(!t||v[i]||t===ROCK||t===STONE||(t>=WOOD&&t<=GATE&&!(t===ICE&&this.life[i])))continue
        if(t!==SAND&&this.react(i,t))continue
        if(gas(t))this.rise(i,t)
        else this.fall(i,t)
      }
      if(a[y*W]!==ROCK)a[y*W]=0
      if(a[y*W+W-1]!==ROCK)a[y*W+W-1]=0
    }
    for(let x=0;x<W;x++){
      if(a[x]!==ROCK)a[x]=0
      if(a[N-W+x]!==ROCK)a[N-W+x]=0
    }
    if(l.machine){this.checkMachine();return}
    for(const g of this.danger)if(this.collect(g))this.lost=true
    if(!this.lost&&this.goals[this.stage]&&this.collect(this.goals[this.stage])){
      // The basin takes the offering, including persistent generators and
      // growing tips that would otherwise spill into the next objective.
      const g=this.goals[this.stage]
      if(g.reagent)for(let y=g.y-18;y<=g.y;y++)for(let x=g.x-10;x<=g.x+10;x++){
        const i=y*W+x,b=a[i]
        if(b!==ROCK&&b!==STONE&&b!==GATE&&b!==VENT)this.set(i,AIR)
      }
      this.stage++
      for(const [x,y,w,h,s] of l.gates)if(s===this.stage)this.rect(x,y,w,h,AIR)
    }
  }
}
root.Dust={W,H,N,AIR,ROCK,STONE,SAND,WATER,FIRE,STEAM,WOOD,ICE,GLASS,VENT,COLD,GATE,OIL,FROST,ACID,SPORE,VINE,MIST,LAVA,SALT,BRINE,SNOW,SKY,DUST,CLOUD,GALE,SPARK,COPPER,WET,MAGNET,IRON,VOID,SIEVE,ECHO,SPRING,RAY,MIRROR,PRISM,SPONGE,NECTAR,POLLEN,BLOOM,EMBER,AMBER,PHOENIX,SKYSEED,CRYSTAL,DYNAMO,PLATE,BOILER,SLUICE,LIFT,BELT,RETURN,names,colors,base,rares,supply,info,rng,shuffle,World,liquid,gas,fuel,neighbors}
})(globalThis)
