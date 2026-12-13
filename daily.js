/* Daily Drift · three rooms for everyone on the same UTC day.
   Three powers and two layouts per power give six choices at each
   difficulty. All 216 cards appear before the cycle starts again. */
(function(D){
'use strict'
const {ROCK,STONE,SAND,WATER,FIRE,STEAM,WOOD,ICE,VENT,OIL,FROST,SPORE,VINE,MIST,GLASS,
 SALT,SNOW,SKY,DUST,SPARK,COPPER,SPONGE,SIEVE,ECHO,NECTAR,POLLEN,BLOOM,AMBER,EMBER,BRINE,IRON,PLATE,SLUICE,BELT,ACID,BOILER,MIRROR}=D
const dayNumber=(date=new Date())=>Math.floor(+date/86400000)
const dayLabel=day=>new Date(day*86400000).toISOString().slice(0,10)
const chapters=['Updraft','Sunken Ember','The Fold','Amber Stair','Cinder Bloom','The Other Garden','Storm Spindle','Winter Kiln','Astral Foundry']
const extra=['Storm Lantern','The Honeycomb','Snowmelt','Sky Apiary','Solar Orchard','The Lost Mill','Gale Cathedral','The Last Light','The Ninth Tide']
const dailyTier=id=>Math.floor((id>=36?id-36:id-21)/3)
const isDailyRoom=id=>id>=21&&id<=29||id>=36&&id<=44
const signs=['wind','sun','gate']
function dailyRoute(day){
 // Rotate the three tiers on interlocking cycles. When the fast wheel
 // wraps, the next wheel advances too. No slot repeats on adjacent days.
 const n=((day-20805)%27+27)%27,a=n%3,b=Math.floor(n/3)%3,c=Math.floor(n/9)
 const slot=((day-20800)%216+216)%216,offset=slot%27
 // Each occurrence of a power triple cycles through all eight ways
 // to pair it with the original and alternate layouts.
 const variants=(Math.floor(slot/27)+Math.floor(offset*8/5))%8
 return [21+a,24+(a+b+1)%3,27+(a+c+2)%3].map((id,i)=>id+((variants>>i)&1)*15)
}
function dailyRoom(id,day){
 const rand=D.rng((day+31)*257+id*17791)
 const l={id,daily:true,revision:[21,22,23,24,26].includes(id)?2:1,title:id>=36?extra[id-36]:chapters[id-21],power:signs[(id-21)%3],blocks:[],wards:[],goals:[],traps:[],sources:[],drains:[],portals:[],gates:[],stock:{},hints:[],charges:{}}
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
   kit(3,2,[[STONE,210],[SALT,205],[SPARK,98],[SAND,70],[SIEVE,65],[OIL,40],[SPONGE,45]])
   base(0,118,46);base(46,165,77);base(232,118,110);base(342,103,58)
   spring(93,84);box(227,96,5,22);box(310,96,6,22)
   box(283,115,69,3,COPPER);box(350,63,5,52,WOOD);box(336,61,42,5,WOOD)
   ward(205,91,195,31);ward(309,0,91,91)
   goal(260,117,BRINE,44,'Fill the high basin with brine',27,18)
   goal(350,75,FIRE,5,'Carry a spark to the fuse',11,17)
   hint('Your belt has Salt. The blue spring below is the only source of water.','Drag Slipstream from the falling stream to just over the tall lip. Once the water lands, scatter Salt over the pool.')
   hint('Brine conducts electricity. Look for the Copper strip running from the pool to the timber.','Keep the brine in contact with the orange strip and drop Spark onto the wet end of the wire. Add Salt if the green fades.')
   break
 case 22:
   kit(3,1,[[EMBER,180],[MIST,180],[STONE,195],[SAND,62],[SIEVE,90],[SPONGE,65],[OIL,46]])
   base(0,116,55);base(55,156,123);base(185,106,49);base(306,146,94)
   pool(88,151,76,16,ICE);box(81,44,90,5)
   box(195,103,34,3,EMBER)
   box(292,70,6,58,WOOD);box(292,67,66,6,WOOD)
   ward(78,124,96,32);ward(76,0,98,79);ward(244,0,156,146)
   gate(248,4,6,148,2)
   goal(126,150,WATER,54,'Thaw the sunken ice',28,17)
   goal(126,78,STEAM,95,'Raise steam from the meltwater',30,28)
   goal(340,83,FIRE,5,'Send fire across the chasm',13,20)
   hint('The ice is sealed behind a violet ward. A heat wave can cross the border.','Aim Sunburst in the open strip just above the ice. Save the glowing Ember powder for the meltwater.')
   hint('An Ember sinks and keeps boiling droplets even under water.','Brush a short line of Ember above the pool. Let it fall into the blue water and watch for steam at the roof.')
   hint('An Ember can hatch a phoenix. The red coals on the middle cliff are already hot. Which element floats up and catches fire?','Drag pink Aether across the top of the glowing coals. A phoenix flies to the right and lights the timber beyond the gate.')
   break
 case 23:
   kit(4,2,[[STONE,125],[SAND,153],[MIST,138],[SIEVE,74],[OIL,40],[SPONGE,45],[POLLEN,55]])
   base(0,91,53);base(160,0,31);base(224,147,111);base(335,115,65)
   box(234,141,90,6,VENT);box(223,39,110,5);spring(97,62)
   ward(216,0,121,85);ward(216,122,121,30)
   goal(279,68,STEAM,90,'Feed the vent beyond the wall',25,22)
   goal(257,70,SKY,42,'Reverse the rain into skywater',24,24)
   goal(300,70,DUST,32,'Raise sand as stardust',27,24)
   hint('Waygate carries falling matter through the wall. Start on the spring and aim at the gap above the glowing vent.','Drag from the water into the open strip over the vent. Place the exit between the two upper altars.')
   hint('Powers can change when they touch an element. Feed rising Aether to the blue entrance of the Waygate.','Draw Aether just below the entrance. The ring turns pink and water leaves it flowing upward. Refresh Waygate if it has faded.')
   hint('The same pink current lifts sand into stardust. You can also create it directly under the star.','Let Sand fall through the pink gate. Or brush Aether through falling Sand in the open strip directly below the star.')
   break
 case 24:
   kit(4,2,[[STONE,440],[POLLEN,330],[WATER,30],[FROST,45],[SAND,70],[SPONGE,55],[ICE,28]])
   base(0,105,30);base(83,151,100);spring(56,63,0,2)
   box(88,130,4,21);box(164,130,4,21)
   base(233,100,105);base(338,79,62);box(239,97,98,4,VENT);ward(212,0,165,107)
   goal(128,149,WATER,64,'Fill the empty mixing bowl',32,18)
   goal(128,145,NECTAR,29,'Sweeten the lower pool',32,17)
   goal(274,98,AMBER,26,'Cast amber on the upper vent',33,14)
   gate(201,34,7,115,2)
   hint('The spring drains into a chasm. A bridge can carry water over the rim.','Draw Stone from under the spring down toward the open bowl. End the line above its near rim.')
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
   kit(3,2,[[STONE,194],[SPORE,120],[FROST,140],[WATER,23],[ICE,55],[SIEVE,70],[POLLEN,95]])
   base(0,103,43);base(155,0,25);base(211,151,141);base(352,106,48)
   spring(86,62,0,1)
   box(227,124,6,27);box(322,124,6,27);ward(207,0,134,92);ward(207,116,134,40)
   goal(278,150,WATER,110,'Water the dry garden',28)
   goal(278,91,D.CRYSTAL,21,'Grow a crystal canopy',40,52)
   hint('A thirsty seed needs more water than you carry. Use the spring across the wall.','Drag Waygate from the stream to the gap between the two violet borders, aligned with the seed.')
   hint('Frost and Spore together grow crystal instead of flowers. Mix them in the air above the garden.','Pause. Use brush size 1. Draw Spore in the open strip away from the gate exit, then Frost just below it. Let the lines touch. Resume and watch the blue branches climb.')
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
 case 36:
   kit(3,2,[[SPARK,110],[SAND,230],[STONE,200],[SIEVE,120],[IRON,90],[SALT,90],[SPONGE,60]])
   base(0,119,60);base(60,150,100);base(220,111,107);base(327,86,73)
   box(260,48,5,45,WOOD);box(260,48,71,5,WOOD)
   box(217,96,4,15);box(280,89,5,22)
   ward(169,0,231,116)
   goal(314,64,FIRE,5,'Send lightning into the wick',11,18)
   goal(251,110,SAND,52,'Fly sand onto the high ledge',27,18)
   hint('Slipstream can turn a falling Spark into lightning. Point the wind at the hanging timber.','Drag from the open air near the low ledge to the vertical wick. Drop Spark into the current near its tail.')
   hint('The same current can carry solid grains. Keep the arrow above the lip of the high ledge.','Aim slightly above the hourglass. Shake Sand into the breeze near its tail. Renew the wind if it dies down.')
   break
 case 37:
   kit(3,2,[[POLLEN,510],[STONE,260],[SAND,88],[SIEVE,80],[OIL,65],[SPONGE,50],[SPORE,85]])
   base(0,100,72);base(72,145,61);base(133,154,135);base(268,134,62);base(330,98,70)
   pool(147,148,110,20,ICE);ward(139,120,127,33)
   goal(165,147,WATER,52,'Thaw the honeycomb',18,19)
   goal(201,147,NECTAR,34,'Brew nectar from the thaw',21,22)
   goal(234,147,AMBER,16,'Seal the far cell in amber',19,21)
   hint('Two bursts of heat can have very different effects. Melt enough ice for all three cells.','Use Sunburst a little above the middle of the ice. Keep the second charge for the last step.')
   hint('Pollen turns meltwater into nectar. Leave a surplus for the last cell.','Brush Pollen across the entire pool, including above the last altar. Wait for gold to spread through the water.')
   hint('Heat sets golden nectar like resin.','Cast your last Sunburst over the last cell while it is full of nectar. If it is dry, undo and add more Pollen.')
   break
 case 38:
   kit(3,2,[[FROST,108],[SALT,160],[STONE,142],[SAND,95],[SPONGE,88],[OIL,41],[SIEVE,130]])
   base(0,100,59);base(155,0,39);base(221,150,124);base(345,98,55)
   spring(90,51);box(228,112,6,38);box(320,112,6,38)
   ward(211,0,127,61);ward(215,122,121,32)
   goal(277,116,SNOW,42,'Make snow beyond the wall',32,21)
   goal(277,149,BRINE,50,'Thaw snow into brine',39,26)
   hint('A Waygate can transform its cargo. Try Frost at the entrance while water flows through.','Connect the spring to the open sky above the snow altar. Touch the blue entrance with Frost so the drops emerge as snow.')
   hint('Snow keeps falling after the first altar fills. Salt dissolves into snow.','Let the snow pile up. Draw a band of Salt under the exit so it falls into the pile.')
   break
 case 39:
   kit(5,2,[[SPORE,48],[MIST,225],[STONE,200],[WATER,44],[SIEVE,120],[SAND,55],[SPONGE,70]])
   base(0,104,58);base(58,155,136);pool(90,155,79,13)
   box(84,35,98,6);ward(71,0,117,98)
   base(247,104,98);base(345,76,55);box(247,100,88,4,VENT)
   ward(224,0,154,112);gate(205,31,5,121,2)
   goal(130,90,BLOOM,6,'Hang flowers from the ceiling',40,44)
   goal(130,154,NECTAR,10,'Catch pollen in the pond',32,18)
   goal(277,102,AMBER,8,'Carry nectar to the high vent',27,15)
   hint('Aether gives a seed the power to climb. The roof is a good place for a hanging garden.','Draw Spore just below the violet ceiling ward. Immediately brush Aether below it. You can pause to prepare both layers.')
   hint('The flowers shed pollen from high up. Guide it into the water.','Let the pollen drift into the pond. A wide row of hanging flowers will produce more of it.')
   hint('Gold must reach heat to turn into amber. Wait for enough gold to gather.','Start the wind in gold near the rim closest to the vent. Avoid the vines and aim high enough to clear both rims.')
   break
 case 40:
   kit(4,2,[[SPORE,160],[STONE,330],[SAND,85],[ICE,48],[SIEVE,120],[NECTAR,85],[SPONGE,98]])
   base(0,111,53);base(70,144,122);pool(87,144,88,17)
   box(72,41,123,5);ward(70,0,131,88)
   box(216,58,6,41,WOOD);box(216,55,110,6,WOOD)
   ward(208,0,192,115);base(239,152,97);base(336,117,64)
   spring(205,87,2);gate(236,118,5,35,2)
   goal(118,92,BLOOM,9,'Grow flowers below the awning',29,43)
   goal(307,72,FIRE,6,'Light the far fuse with wings',14,20)
   goal(300,151,WATER,70,'Water the sleeping seed',18,13)
   hint('Aim for flowers high enough to fly under the awning.','Drop Spore on the water near the middle of the basin. Let the vines finish growing.')
   hint('Sunburst can turn a flower into a phoenix. One of those birds needs a clear flight to the timber.','Cast heat just beneath the flower tips near the side closest to the fuse. Birds fly right for 100 cells.')
   hint('The spring has opened. The seed needs a route past the gap.','Draw Stone from just below the spring down to the ledge. End the ramp over the seed.')
   break
 case 41:
   kit(5,2,[[COPPER,575],[BELT,490],[MIST,180],[STONE,225],[SAND,14],[SIEVE,99],[WATER,35]])
   base(0,99,56);base(141,0,15);spring(93,55)
   box(175,111,44,4,PLATE);box(175,115,65,4,COPPER)
   box(259,43,4,57);box(290,43,4,57);box(263,96,27,4,SLUICE)
   box(249,96,14,4,COPPER);box(263,49,27,47,SAND)
   base(166,158,54);base(306,155,94)
   ward(163,126,52,38);ward(263,30,31,71);ward(300,0,100,85)
   goal(182,157,WATER,84,'Spill water past the sensor',18,19)
   goal(342,154,SAND,95,'Open the silo and mill sand',23,17)
   goal(342,79,DUST,22,'Lift the surplus into stardust',27,24)
   hint('The plate senses passing water. The altar sits below its edge.','Open a Waygate from the spring to just above the edge of the green Sensor nearest the wall. Leave room for water to spill over.')
   hint('A Copper bridge can open the Sluice. Catch the sand before releasing it.','Lay an East belt under the silo ending just above the hourglass. Draw Copper between the two orange contacts.')
   hint('Aether lifts loose sand. The silo is finite, so use the pile at the hourglass.','Brush Aether over the surface of the sand pile below the star. Add a little Sand from your belt if needed.')
   break
 case 42:
   kit(6,2,[[ECHO,97],[SAND,85],[ACID,180],[STONE,230],[IRON,75],[SALT,70],[SIEVE,105]])
   l.charges.sun=1
   base(0,117,54);base(54,163,91);base(218,116,111);base(329,86,71)
   box(215,95,5,21);box(293,81,5,35);box(216,32,119,6)
   ward(214,0,186,124)
   goal(254,115,SAND,110,'Print sand into the vault',33,20)
   goal(237,115,GLASS,32,'Cast a glass window',17,26)
   goal(245,115,ACID,36,'Etch through the glass',25,34)
   Object.assign(l.goals[2],{event:true,reagent:ACID})
   hint('The vault takes more sand than your belt holds. Find a way to make a steady stream and carry it up.','Draw Echo halfway up the low side. Aim Slipstream from below it into the upper vault. Lay Sand on Echo and leave enough time for a pile to form after the first offering.')
   hint('Sunburst fuses dry sand. The near side of the pile is within reach from outside the ward.','Wait for a deep pile. Tap Sunburst just outside the violet wall, level with the pile. Leave some extra glass for the final altar.')
   hint('The acid must hit solid glass. More sand can bury the target.','Let the first current run out. Aim a short Slipstream just over the lip of the vault and add Acid to the breeze.')
   break
 case 43:
   kit(6,1,[[MIRROR,185],[COPPER,395],[BOILER,178],[FROST,170],[STONE,315],[SPONGE,95],[SIEVE,100]])
   l.charges.gate=2
   base(0,152,146);pool(61,146,73,20,ICE);spring(95,65,1)
   l.sources[0].period=6
   box(170,0,16,107);box(170,128,16,52)
   box(205,40,6,140);box(205,40,146,5)
   box(205,101,6,32,GLASS)
   base(244,151,116);base(360,101,40)
   box(249,127,5,24);box(341,121,5,30)
   box(142,117,1,1,D.RAY)
   ward(53,121,89,30);ward(215,0,146,85);ward(174,97,50,42)
   goal(98,145,WATER,50,'Thaw the lower reservoir',26,18)
   goal(281,73,STEAM,70,'Power a distant steam still',39,26)
   goal(285,115,SNOW,10,'Coax snow from the vapor',33,27)
   hint('The still needs water and heat. First make liquid water. Look for a ray that can carry power through glass.','Tap Sunburst in the opening above the ice. Leave enough thawed water under the violet border for the next step.')
   hint('Sunlight powers Copper. Lay a Boiler on the floor and run a wire from its edge up into the beam. Water can get through the wall by Waygate.','Aim the beam into a vertical Copper line by the wall of the dry tank. Connect the bottom end to a Boiler. Connect the new spring to the open air above the Boiler with Waygate.')
   hint('The same droplets can cool all the way to snow. Let the vapor rise first.','Brush Frost across the white plume below the upper ward. Renew the Waygate if the steam stops.')
   break
 case 44:
   kit(7,2,[[SPARK,96],[SPORE,165],[STONE,345],[SAND,90],[POLLEN,120],[SIEVE,115],[SPONGE,80]])
   l.charges.wind=2;l.charges.sun=1
   base(0,104,38);base(38,162,86);base(135,0,15)
   box(135,52,15,36,GLASS);box(127,54,6,31,WOOD);box(79,51,54,5,WOOD)
   ward(75,0,65,98)
   spring(76,100,1);base(167,153,119)
   box(179,124,5,29);box(260,124,5,29);box(164,53,122,5)
   ward(162,0,125,96);ward(165,126,118,32)
   box(303,70,6,57,WOOD);box(303,67,63,6,WOOD)
   ward(294,0,106,131)
   gate(288,39,5,94,3)
   base(329,137,71)
   goal(89,64,FIRE,6,'Strike the hanging match',10,16)
   goal(222,152,WATER,144,'Fill the hidden garden',31,17)
   goal(227,99,BLOOM,9,'Grow a solar canopy',27,34)
   goal(353,83,FIRE,5,'Kindle the final beacon',12,19)
   hint('The spring is locked. Save Sunburst for later. Send a lightning bolt into the hanging timber.','Aim Slipstream from just above the low ledge toward the vertical match. Sprinkle Spark into the tail of the wind.')
   hint('The activated spring is separated from the garden by a wall.','Connect the stream to the gap between the two garden wards with Waygate. Let the pool begin to fill.')
   hint('You need a living crown above the garden. Leave space for fire to fly from the high branches.','Drop Spore into the water near the right side of the pond. Wait for pink flowers to reach the high altar.')
   hint('Sunburst can hatch a phoenix from a flower. The closest flowers to the last torch have the best chance.','Aim Sunburst just under the right edge of the crown. You want a bird to reach the tall hanging stem.')
   break
 }
 // Mirror a given layout without mirroring the physical rules or the HUD.
 l.flipped=rand()<.5&&![22,40,41,43,44].includes(id)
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
Object.assign(D,{dailyRoom,dailyRoute,dailyTier,isDailyRoom,dayNumber,dayLabel,powersByRoom:signs})
})(globalThis.Dust)
