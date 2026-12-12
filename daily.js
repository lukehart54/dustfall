/* Daily Drift · three rooms for everyone on the same UTC day.
   Each 27-day cycle uses every combination once. The layouts also change
   direction and position. Rooms do not borrow the campaign's inventory. */
(function(D){
'use strict'
const {ROCK,STONE,SAND,WATER,FIRE,STEAM,WOOD,ICE,VENT,OIL,FROST,SPORE,VINE,MIST,GLASS,
 SALT,SNOW,SKY,DUST,SPARK,COPPER,SPONGE,SIEVE,ECHO,NECTAR,POLLEN,BLOOM,AMBER}=D
const dayNumber=(date=new Date())=>Math.floor(+date/86400000)
const dayLabel=day=>new Date(day*86400000).toISOString().slice(0,10)
const chapters=['Updraft','Sunken Ember','The Fold','Amber Stair','Cinder Bloom','The Other Garden','Storm Spindle','Winter Kiln','Astral Foundry']
const signs=['wind','sun','gate']
function dailyRoute(day){
 // Rotate the three tiers on interlocking cycles. When the fast wheel
 // wraps, the next wheel advances too. No slot repeats on adjacent days.
 const n=((day-20805)%27+27)%27,a=n%3,b=Math.floor(n/3)%3,c=Math.floor(n/9)
 return [21+a,24+(a+b+1)%3,27+(a+c+2)%3]
}
function dailyRoom(id,day){
 const rand=D.rng((day+31)*257+id*17791)
 const l={id,daily:true,title:chapters[id-21],power:signs[(id-21)%3],blocks:[],wards:[],goals:[],traps:[],sources:[],drains:[],portals:[],gates:[],stock:{},hints:[],charges:{}}
 const box=(x,y,w,h,t=ROCK)=>l.blocks.push([x,y,w,h,t])
 const base=(x,y,w)=>box(x,y,w,180-y)
 const goal=(x,y,t,max,label,w=12,h=13)=>l.goals.push({x,y,t,max,w,h,label})
 const hint=(first,second)=>l.hints.push([first,second])
 const ward=(...p)=>l.wards.push(p)
 const gate=(...p)=>l.gates.push(p)
 const spring=(x,y,start=0,until=Infinity)=>l.sources.push({x,y,start,until,t:WATER,r:3,period:2})
 const kit=(par,charges,pairs)=>{
   l.par=par;l.charges[l.power]=charges;l.kit=[]
   for(const [t,n] of pairs){l.kit.push(t);l.stock[t]=n}
 }
 const pool=(x,y,w,h,t=WATER)=>{
   box(x-4,y-h-4,4,h+5);box(x+w,y-h-4,4,h+5)
   box(x,y,w,5);box(x,y-h,w,h,t)
 }
 const bank=()=>{base(0,105,43);base(43,160,90);base(134,165,36);base(335,117,65)}
 switch(id){
 case 21:
   kit(1,2,[[STONE,200],[SAND,70],[WATER,10],[FROST,70],[SIEVE,68],[OIL,45],[ICE,60]])
   base(0,118,46);base(46,165,77);base(242,101,100);base(342,69,58)
   spring(93,84);ward(203,22,174,84)
   goal(268,100,WATER,65,'Lift the stream to the high seed',24)
   hint('Use Slipstream. Its tail needs a steady supply of water. The arrow can reach inside a ward.','Drag from the falling stream to a point just above the high ledge, near its lip. Aim a little above the seed.')
   break
 case 22:
   kit(1,2,[[STONE,110],[WATER,16],[SAND,60],[SPONGE,60],[ICE,35],[OIL,45],[MIST,33]])
   bank();base(145,146,125);box(154,41,107,4);pool(162,146,92,18)
   ward(145,0,122,108);ward(151,121,114,30)
   goal(208,67,STEAM,120,'Boil the pool from a distance',27,22)
   hint('Sunburst reaches through violet borders. Tap outside the ward and the heat will travel in.','Tap the thin open strip above the pool, directly below the steam altar.')
   break
 case 23:
   kit(1,2,[[STONE,95],[SAND,75],[WATER,12],[FROST,30],[ICE,28],[SIEVE,74],[OIL,40]])
   base(0,91,53);base(160,0,31);base(224,147,111);base(335,115,65)
   box(234,141,90,6,VENT);box(223,39,110,5);spring(97,62)
   ward(216,0,121,85);ward(216,122,121,30)
   goal(279,68,STEAM,90,'Feed the vent beyond the wall',25,22)
   hint('Waygate is a one-way passage. Drag from the water to the open space between the wards.','Start on the falling stream. End above the orange vent. The water will boil as soon as it lands.')
   break
 case 24:
   kit(3,2,[[STONE,120],[POLLEN,330],[WATER,30],[FROST,45],[SAND,70],[SPONGE,55],[ICE,28]])
   base(0,107,66);base(66,151,117);pool(92,151,72,14)
   base(233,100,105);base(338,79,62);box(239,97,98,4,VENT);ward(212,0,165,107)
   goal(128,145,NECTAR,29,'Sweeten the lower pool',32,17)
   goal(274,98,AMBER,26,'Cast amber on the upper vent',33,14)
   gate(201,34,7,115,1)
   hint('Your belt contains a floating ingredient that sweetens water. Save some for the next step.','Dust the low pool broadly with Pollen. You want extra golden nectar in the water.')
   hint('Nectar cooks into amber. Find a way to carry it up to the orange ledge.','Drag Slipstream from just inside the golden surface, near the center, to the open space above the vent. Keep the flight path clear of the rim.')
   break
 case 25:
   kit(3,2,[[STONE,130],[SPORE,125],[WATER,15],[POLLEN,115],[SAND,84],[SPONGE,60],[ICE,64]])
   bank();base(154,151,133);pool(176,151,87,16,ICE)
   box(176,58,83,5,WOOD);box(178,58,5,32,WOOD)
   ward(162,0,114,93);ward(166,129,105,27);gate(175,127,90,3,1)
   goal(249,68,FIRE,6,'Light the hanging fuse',12,15)
   goal(219,90,BLOOM,8,'Grow a crown above the ice',29,26)
   hint('Your first Sunburst can reach the short wooden stem. Keep the second for the ice.','Tap Sunburst just outside the ward at the tip of the timber. Let the flame go out.')
   hint('A cold bed needs to thaw before a seed can root.','Cast Sunburst above the middle of the ice. Drop a few Spore seeds onto the new pond. Give them time to bloom.')
   break
 case 26:
   kit(3,2,[[STONE,194],[SPORE,120],[SAND,180],[WATER,23],[ICE,55],[SIEVE,70],[POLLEN,95]])
   base(0,103,43);base(155,0,25);base(211,151,141);base(352,106,48)
   spring(86,62,0,1)
   box(227,124,6,27);box(322,124,6,27);ward(207,0,134,92);ward(207,116,134,40)
   goal(278,150,WATER,110,'Water the dry garden',28)
   goal(278,92,BLOOM,6,'Grow flowers in the ward',40,52)
   hint('A thirsty seed needs more water than you carry. Use the spring across the wall.','Drag Waygate from the stream to the gap between the two violet borders, aligned with the seed.')
   hint('The spring stops after the first offering. Grow a flower from the remaining water.','Drop Spore in the open strip above the wet ground. If you need more water, add a small tap before planting.')
   break
 case 27:
   kit(5,2,[[STONE,93],[SALT,210],[SPARK,90],[MIST,158],[SAND,45],[FROST,82],[SIEVE,80]])
   base(0,127,58);base(87,144,138);base(251,151,149)
   box(87,100,89,5,COPPER);box(207,100,117,5,COPPER)
   box(176,102,31,3,ICE);box(176,105,31,3)
   box(324,69,6,36,WOOD);box(324,69,43,5,WOOD)
   ward(125,0,219,89);ward(170,101,43,9);ward(215,89,185,20);ward(344,0,56,89)
   pool(252,151,44,12);gate(252,131,44,8,1);ward(247,109,142,16)
   goal(359,79,FIRE,6,'Carry a charge over ice',10,17)
   goal(347,122,SKY,19,'Send skywater across the ward',16,13)
   hint('The wire needs a conducting liquid. There is a narrow window over the ice for your ingredients.','Salt the full width of the ice in the gap. Once you have a green strip, drop Spark on the exposed end of the wire.')
   hint('Aether rises. You can reach water from the small opening just over the surface.','Aim Slipstream from the pool surface into the altar. Brush Aether along the waterline at the start of the current.')
   break
 case 28:
   kit(4,2,[[STONE,545],[FROST,135],[SALT,105],[SAND,43],[WATER,12],[SPONGE,85],[SIEVE,70]])
   base(0,88,116);base(210,146,123);base(333,92,67)
   box(215,139,104,7,VENT);box(216,41,110,4)
   pool(139,144,39,11,OIL);base(135,149,47)
   ward(127,115,60,38);gate(187,52,6,98,1)
   spring(88,53,1)
   goal(158,142,FIRE,23,'Ignite the sealed oil',16,16)
   goal(257,126,SNOW,18,'Turn hot vapor to snow',48,41)
   goal(266,71,STEAM,118,'Send steam above the snow',25,25)
   ward(214,0,117,78);ward(212,136,118,11)
   hint('Heat can reach oil through the ward. You will need a path from the spring to the orange vent.','Tap Sunburst directly above the oil. Draw a thin stone ramp from inside the spring down to the hot ledge.')
   hint('Cold powder forms snow when it meets rising steam.','Once water reaches the orange vent, draw a band of Frost through the steam in the opening between the wards.')
   hint('The vent must keep working once the frost runs out.','Keep a clear path above the vent and wait for the steam. Use a second Sunburst on stray ice if it blocks the stream.')
   break
 case 29:
   kit(5,2,[[STONE,280],[SAND,98],[MIST,210],[ECHO,80],[WATER,20],[FROST,90],[POLLEN,40]])
   base(0,115,51);base(144,0,35);base(209,153,145);base(354,91,46)
   box(215,44,120,4);box(232,134,4,19);box(318,134,4,19)
   ward(208,0,131,94);ward(208,132,131,23);ward(178,0,31,155);ward(208,94,131,7)
   box(82,127,46,6);gate(211,86,126,5,1)
   goal(274,152,SAND,130,'Print sand across the divide',27,12)
   goal(274,71,DUST,40,'Raise stardust above the vault',28,22)
   hint('The altar wants more sand than you carry. Multiply it before sending it through a Waygate.','Build an Echo shelf near the wall on the starting side. Draw Waygate from below it to the open strip above the altar. Pour sand onto Echo.')
   hint('Surplus sand makes stardust. Keep it dry and lift it through the ward.','Aether needs to touch sand. Turn some of the falling sand pink as it crosses the strip above the altar. Or make a fresh shelf in that strip and lift sand there.')
   break
 }
 // Mirror a given layout without mirroring the physical rules or the HUD.
 l.flipped=rand()<.5
 // Shift the playable arrangement while keeping the rock at the edges.
 l.shift=Math.floor(rand()*25)-12
 for(const list of [l.blocks,l.wards,l.gates])for(const r of list){
   const width=r[0]+r[2]===400?400:Math.min(400,r[0]+r[2]+l.shift)
   r[0]=r[0]===0?0:Math.max(0,r[0]+l.shift)
   r[2]=width-r[0]
 }
 for(const g of [...l.goals,...l.sources])g.x+=l.shift
 if(l.flipped){
   for(const list of [l.blocks,l.wards,l.gates])for(const r of list)r[0]=400-r[0]-r[2]
   for(const g of [...l.goals,...l.sources])g.x=399-g.x
 }
 return l
}
Object.assign(D,{dailyRoom,dailyRoute,dayNumber,dayLabel,powersByRoom:signs})
})(globalThis.Dust)
