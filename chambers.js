(function(D){
'use strict'
const {H,ROCK,STONE,SAND,WATER,FIRE,STEAM,WOOD,ICE,VENT,COLD,OIL,ACID,MIST,SPORE,FROST,LAVA,GLASS,VINE,SALT,BRINE,SNOW,SKY,DUST,CLOUD,SPARK,COPPER,WET,MAGNET,IRON,SIEVE,ECHO,RAY,MIRROR,PRISM,SPONGE,NECTAR,POLLEN,BLOOM,EMBER,AMBER,PHOENIX,base,rares,names,rng,shuffle}=D
const titles=['The First Spring','Kindling','Golden Measure','Cloud Garden','The Thaw','Twin Tributaries','The Hollow Key','Inverted Rain','The Crucible','Ember Crossing','A Glass Divide','The Long Way','The Three Keepers','Heart of the Sun','Stillwater','Hanging Gardens','The Broken Circuit','Starfall Mill','The Split Sun','The Lodestone','The Last Eclipse']
const path=[[0],[1,2],[3,4,15],[5,6,16],[7,8,17],[9,10,18],[11,12,19],[13,20]]
const trials=[15,16,17,18,19,20]
const themes=['Reverse gravity & grow a canopy','Build a circuit across ice','Multiply a handful of sand','Bend light through a prism','Lift iron & carry a charge','Rewire a solar engine']
const realms=['The Verdant Deeps','Violet Vaults','The Sun Forge']
const realm=depth=>depth<3?0:depth<6?1:2
const goalText={ [WATER]:'Guide water to the seed',[SAND]:'Fill the hourglass with sand',[FIRE]:'Light the brazier with fire',[STEAM]:'Send steam to the cloud'}
function chamber(id,inventory=base){
 const l={id,title:titles[id],blocks:[],wards:[],goals:[],traps:[],sources:[],drains:[],portals:[],gates:[],stock:{},hints:[],lab:id===14}
 const block=(x,y,w,h,t=ROCK)=>l.blocks.push([x,y,w,h,t])
 const ground=(x,y,w)=>block(x,y,w,H-y)
 const slope=(x,y,end,dy,thick=H)=>{
   for(let i=x;i<end;i++){const top=y+Math.floor((i-x)*dy/(end-x));block(i,top,1,Math.min(H-top,thick))}
 }
 const ward=(...r)=>l.wards.push(r)
 const gate=(x,y,w,h,s)=>l.gates.push([x,y,w,h,s])
 const spring=(x,y,start=0,t=WATER,until=Infinity,r=3,period=1)=>l.sources.push({x,y,t,r,start,until,period})
 const goal=(x,y,t,max,w=10,h=12)=>l.goals.push({x,y,t,w,h,max,label:goalText[t]||('Offer '+names[t].toLowerCase()+' to the shrine')})
 const trap=(x,y,t=WATER,w=14,max=40)=>l.traps.push({x,y,t,w,h:7,max})
 const portal=(x,y,u,z)=>l.portals.push([x,y,u,z])
 const hint=(...h)=>l.hints.push(h)
 const budget=(stone,sand,water,fire)=>{l.stock={[STONE]:stone,[SAND]:sand,[WATER]:water,[FIRE]:fire}}
 const kit=(types,amounts)=>{l.kit=types;types.forEach((t,i)=>l.stock[t]=amounts[i])}
 const task=(x,y,t,n,label,w,h)=>{goal(x,y,t,n,w,h);l.goals.at(-1).label=label}
 const rare=inventory[4]||OIL
 // The same room demands different transformations for different drafts.
 function crucible(x,y,reagent){
   const [product,count,label,first,second]={
    [FROST]:[ICE,22,'Freeze water in the basin','The shrine counts ice forming in its pool.','Sprinkle Frost across the surface. The cold travels through connected water.'],
    [SPORE]:[VINE,26,'Grow vines in the basin','Vines root where spores meet water.','Place a little Spore at the surface of the blue pool. Give the vines time to spread.'],
    [LAVA]:[GLASS,22,'Forge glass in the basin','The shrine asks for glass. Extreme heat and water leave a solid crust.','Sweep Lava across the surface. Another recipe is to melt a layer of sand with fire.'],
    [MIST]:[SKY,14,'Raise a tide of skywater','Aether lifts water away from gravity. Both will rise.','Brush Aether along the surface of the water so the pink tide starts inside the basin.'],
    [SALT]:[BRINE,18,'Mix brine in the basin','A mineral can turn water into a conductor.','Dust the surface of the pool with Salt.'],
    [SPARK]:[FIRE,20,'Strike the oil with a spark','Oil can ignite from electricity.','Send a falling spark into the purple oil.'],
    [SNOW]:[WATER,10,'Melt snow over the vent','A red floor melts frozen powders.','Sprinkle Snow across the hot basin floor.'],
    [NECTAR]:[AMBER,14,'Cast an amber seal','Heat hardens golden syrup.','Brush Nectar over the glowing hot floor to cast amber.'],
    [EMBER]:[STEAM,13,'Boil the pool with embers','A coal can heat several droplets.','Scatter Ember across the waterline to raise steam.'],
    [POLLEN]:[NECTAR,15,'Brew nectar in the basin','Golden dust sweetens water.','Float Pollen onto the surface of the pool.'],
    [CLOUD]:[WATER,34,'Call down rain','Your own little rainstorm will fill this empty basin.','Draw a narrow Cloud just above the rim. Wait for the rain.'],
    [SPONGE]:[WET,12,'Soak a living wick','Water climbs porous material.','Draw Sponge along the surface. Let the water climb through the strip.'],
    [ECHO]:[SAND,52,'Print sand in the basin','An Echo remembers a sample resting on top. The basin counts copies only.','Draw a horizontal Echo shelf above the rim. Dust it with Sand and let the copies fall.'],
    [OIL]:[FIRE,25,'Ignite oil in the basin','This altar only counts flames born from oil.','Pour Oil into the empty basin. Touch its surface with Fire to start a chain reaction.'],
    [ACID]:[ACID,26,'Dissolve the glass','The pale block in the basin is glass. The shrine counts the grains you dissolve.','Drip Acid over the glass. Avoid washing it away with water.']
   }[reagent]
   block(x-12,y-7,2,8);block(x+11,y-7,2,8)
   if([SNOW,NECTAR].includes(reagent))block(x-10,y,21,1,VENT)
   else if(![OIL,CLOUD,ECHO].includes(reagent))block(x-10,y-4,21,5,reagent===ACID?GLASS:reagent===SPARK?OIL:WATER)
   l.goals.push({x,y,t:product,w:11,h:13,max:count,label,reagent,event:reagent===OIL||reagent===ACID})
   hint(first,second)
 }
 function banks(end=148,begin=254,y=135){
   ground(0,62,28);ground(28,73,43);ground(71,83,18)
   slope(89,86,end,13);slope(begin,y-5,294,5);ground(294,y,44);ground(338,y-15,26);ground(364,y-40,36)
   l.wizard=[54,73]
 }
 function bridgeHint(){hint('Stone hangs in midair. Draw a continuous ramp from the wet cliff down to the seed’s ledge.','Pause first. Drag Stone from just inside the left lip down to just above the right ledge. Let the spring run. Right-click to erase any bumps.')}
 switch(id){
 case 0:
   banks(144,261,137)
   block(338,69,62,13);block(364,77,36,20)
   block(349,57,51,14);block(381,46,19,14)
   spring(108,47);goal(308,136,WATER,120)
   bridgeHint();budget(980,750,60,120)
   break
 case 1:
   banks(152,239,143)
   spring(107,47);block(137,65,7,34,WOOD);block(129,65,18,5,WOOD)
   block(249,103,82,6,WOOD);block(249,108,6,31,WOOD)
   goal(303,142,WATER,160);budget(730,420,50,110)
   hint('Timber burns along its entire length. Clear the wooden dams, then connect the cliffs.','Use fire on the right wall before burning the dam beside the spring. Lay a thin stone path from the left edge to the right ledge.')
   break
 case 2:
   ground(0,71,64);slope(64,92,148,28);ground(148,149,113);slope(261,120,354,-31);ground(354,68,46)
   block(155,111,44,6);block(221,111,34,6);block(199,111,22,6,WOOD)
   ward(147,104,116,48);goal(210,148,SAND,120,13)
   l.wizard=[41,71];budget(400,550,45,140)
   hint('The violet ward stops your brush. Sand can cross it once the timber is gone.','Ignite the tall wooden wick sticking out of the ward, wait for the hatch to burn, then drop sand through the gap.')
   // Expose a wick outside the ward.
   block(200,84,5,28,WOOD)
   break
 case 3:
   ground(0,73,58);slope(58,86,130,17);ground(191,141,96);ground(331,99,69)
   block(202,136,65,5,VENT);block(205,29,58,6)
   goal(234,51,STEAM,55,14,16);spring(95,47)
   ward(199,25,71,57);l.wizard=[40,73];budget(785,520,32,100)
   hint('Steam rises. Carry spring water onto the orange vent below the cloud.','Draw a stone ramp from the lip at the left down to the middle of the vent. End it just left of the cloud so the steam can rise.')
   break
 case 4:
   banks(148,236,137);block(260,106,4,31,ICE);block(260,106,64,4,ICE)
   goal(111,82,SAND,95);gate(153,63,5,52,1)
   goal(291,136,WATER,150);spring(170,57,1)
   budget(645,380,40,240)
   hint('Drop sand on the hourglass to awaken a spring.','The sand altar accepts grains at its base. A short pour directly above it will do.')
   hint('The frozen seed needs a path through ice. Fire melts ice into water.','Sweep a narrow stroke of fire upward along the left side several times to break through the ice wall. Connect the new spring to the bank with a stone ramp.')
   break
 case 5:
   ground(0,84,107);ground(140,139,62);ground(264,126,85);ground(365,85,35)
   spring(105,49);goal(171,138,WATER,150)
   trap(228,158);gate(208,54,7,66,1);goal(310,125,WATER,180)
   ward(263,85,90,44);budget(890,300,20,48)
   hint('Split one spring across two seedlings. For now, focus on the lower one.','Catch the spring against a short, steep stone slope down to the first seed.')
   hint('Redirect water higher up, above your first ramp. Don’t let it drip onto the red thorns.','Pause. Bridge from under the spring to just above the high ledge on the far right. Keep your line thin and unbroken. The ward stops your brush at the lip.')
   break
 case 6:
   ground(0,81,76);slope(76,97,144,14);ground(236,139,108);ground(344,83,56)
   block(181,88,45,6);block(165,44,74,6)
   crucible(202,87,rare);spring(111,55,1)
   gate(228,98,6,48,1);trap(202,160);goal(301,138,WATER,190)
   ward(247,125,90,15);budget(720,390,20,48)
   hint('Thread the stream beneath the hanging island without touching the red thorns.','Pause. Use a thin stroke from the wet ledge to the lower right bank, under the shrine.')
   break
 case 7:
   ground(0,64,50);ground(50,146,116);block(78,141,69,5,VENT)
   block(83,36,68,6);block(151,36,106,6,COLD);ground(244,122,110);ground(354,89,46)
   spring(74,70);goal(113,59,STEAM,60,15,17);goal(295,121,WATER,90)
   trap(199,160);gate(156,42,5,37,1);ward(246,72,109,53)
   budget(1050,330,18,60)
   hint('A vent makes steam. Direct the spring slightly right, then trap vapor under the cloud.','Build a short ramp under the spring onto the vent. A vertical stone wall to the left can keep steam below the shrine.')
   hint('The pale blue ceiling turns vapor back into rain. Make a gutter under the rain.','Use a slanted stone ceiling to carry steam up and right into the blue rime. Catch the falling water with a second ramp ending at the seed bank. Or split the original stream above the vent.')
   break
 case 8:
   ground(0,108,70);ground(108,139,70);ground(215,157,70);ground(315,95,85)
   block(227,152,49,5,VENT);block(210,37,84,6)
   goal(144,138,SAND,104);goal(251,60,STEAM,85,18,17)
   spring(348,55,1);gate(300,73,6,90,1);trap(197,165)
   block(128,99,32,5,WOOD);block(153,78,6,22,WOOD);ward(110,96,68,47);ward(212,33,80,58)
   budget(675,220,30,90)
   hint('The glassmaker’s test begins with the timber hatch. Conserve sand until it is open.','Light the exposed wick, let the heat die down, then pour sand into the hourglass.')
   hint('Take the new spring left and turn it into steam.','Draw a ramp from the spring’s right bank down to the vent, leaving space above it for the vapor.')
   break
 case 9:
   ground(0,73,90);ground(90,94,50);ground(237,146,108);ground(345,95,55)
   block(152,70,162,4,WOOD);block(311,43,5,29,WOOD);block(269,56,48,4,WOOD)
   goal(282,62,FIRE,7,11,12);ward(210,38,127,45);gate(199,81,6,74,1)
   spring(111,52,1);goal(274,145,WATER,172);trap(192,161)
   block(248,108,6,38,WOOD);block(248,98,48,10,WOOD)
   budget(680,235,20,95)
   hint('Carry fire into the ward along the suspended fuse.','Paint a few sparks touching the left tip of the timber. Fire will travel to the brazier.')
   hint('Clear the timber at the seed before releasing water across the gap.','Light the lower wooden wall. Then use a thin stone line across the thorns. If water blocks your flame, temporarily dam it at the source.')
   break
 case 10:
   ground(0,96,89);ground(89,148,62);ground(253,151,91);ground(344,86,56)
   block(118,95,55,6);crucible(140,94,inventory[5]||FROST)
   goal(290,150,STEAM,46,16,20);block(263,151,59,4,VENT)
   spring(81,44,1);gate(185,53,5,95,1);trap(222,166)
   ward(253,105,90,49);block(253,102,41,5,ICE);block(309,102,34,5,ICE)
   budget(990,265,12,80)
   hint('Slip water through the notch in the ice over the heat vent. The red idol below the crossing drinks spills.','Begin your stone line high up, inside the falling stream and above the small island. End above the narrow opening at the right. Build a backstop to catch overshoot.')
   break
 case 11:
   ground(0,75,83);ground(119,145,69);ground(255,144,86);ground(341,93,59)
   goal(144,144,SAND,100);block(120,111,66,6,WOOD);block(173,75,6,37,WOOD)
   spring(69,48,1);gate(108,72,5,69,1)
   portal(215,123,280,55);block(202,124,27,5)
   trap(239,157);block(260,139,68,5,VENT);goal(294,71,STEAM,86,18,18)
   block(266,46,65,6);ward(255,41,78,105);ward(117,111,73,36)
   budget(930,235,16,125)
   hint('Fire is the key to the sand altar below the violet line.','Burn the protruding wick. Wait for the flame to disappear before pouring sand.')
   hint('Cyan rings carry falling matter to their pink twin. Use the portal to reach the isolated vent.','Feed water into the cyan ring by drawing a stone slope from the spring. A tiny upright stone on the far side of the ring keeps the flow in place.')
   break
 case 12:
   ground(0,95,87);ground(102,143,66);ground(216,155,45);ground(310,128,90)
   spring(76,52,2);crucible(130,142,rare);goal(248,154,SAND,90)
   goal(331,127,WATER,180);trap(188,163);trap(282,163)
   block(218,112,39,6,WOOD);block(249,90,5,24,WOOD)
   gate(200,89,5,68,1);gate(296,66,6,76,2)
   ward(215,112,48,46);ward(312,89,70,42);budget(1010,267,18,130)
   hint('Clear the timber before weighing out the sand.','Ignite the exposed wick. Drop sand into the hourglass when the flame has passed.')
   hint('The new spring must clear both red idols.','Pause. Draw a very thin, continuous stone line from high in the spring to the far right ledge. A shallow descent carries the water.')
   break
 case 13:
   ground(0,78,66);ground(91,144,69);ground(214,160,58);ground(306,144,94)
   block(109,89,48,5);crucible(132,88,inventory[6]||LAVA)
   block(230,117,37,5,WOOD);block(249,86,5,32,WOOD);goal(241,159,SAND,125)
   gate(187,47,6,93,1);gate(284,70,6,90,2)
   spring(62,46,2,WATER,3);portal(190,114,338,71);block(174,115,32,5)
   block(316,139,56,5,VENT);goal(336,59,STEAM,96,17,16);block(307,37,69,6)
   trap(277,164);trap(179,165,WATER,9)
   goal(120,143,WATER,160);spring(299,54,3);gate(209,45,5,84,3)
   ward(307,34,69,112);ward(211,113,63,51);ward(89,113,67,33)
   budget(940,260,20,115)
   hint('You need a clean chute for the hourglass.','Ignite the wick in the middle, wait until the last sparks fade, then pour sand.')
   hint('Carry the left spring into the cyan portal. Avoid both red idols.','Pause, then channel water from high under the spring across the little island and into the cyan ring. The pink exit feeds the vent. Add a backstop at the portal.')
   hint('The spring has changed sides. The portal now leads the wrong way. Reclaim stone and cross above it.','Pause and erase the old ramp. Catch the new spring just left of the violet ward. Cross above the portal and end below the small altar so water drops onto the seed. Build a short right wall to keep the flow on the ramp.')
   break
 case 15:
   kit([STONE,MIST,SPORE,FROST,SALT,SPONGE,NECTAR],[95,122,65,20,35,90,16])
   ground(0,102,47);ground(47,145,106);ground(153,112,42)
   ground(219,113,27);ground(246,145,102);ground(348,103,52)
   block(47,133,106,12,WATER);block(246,133,102,12,WATER)
   block(53,43,96,5);ward(40,0,117,124)
   gate(246,123,102,10,1);ward(240,0,111,116)
   task(101,65,SKY,34,'Lift skywater to the left crown',21,17)
   task(296,81,BLOOM,10,'Grow flowers in the high garden',25,26)
   task(296,142,NECTAR,36,'Collect nectar beneath the canopy',42,13)
   hint('The crown catches a liquid that falls upward. Leave the left pond unfrozen.','Paint Aether directly along the middle of the left waterline. A broad stroke lifts a tide through the ward.')
   hint('A garden grows from a wet surface. It needs room above it to branch.','Sprinkle Spore over the middle of the right pool. Its tallest tips flower in the high ward.')
   hint('The flowers keep feeding the water below. Watch what their drifting gold dust makes.','Give the pollen time to reach the pool. If it gets trapped, seed a few more vines near the edges of the canopy.')
   break
 case 16:
   kit([STONE,SALT,SPARK,COPPER,FROST,IRON,SPONGE],[90,105,80,65,40,40,95])
   ground(0,128,49);ground(49,155,306);ground(355,95,45)
   block(53,92,73,5,COPPER);block(155,92,157,5,COPPER)
   block(126,96,29,4);block(126,94,29,2,ICE)
   block(312,72,6,25,WOOD);block(312,71,38,6,WOOD)
   block(60,130,30,4,COPPER);block(105,130,192,4,COPPER)
   block(297,125,36,9,WATER);block(290,134,51,4,COPPER);block(292,124,5,6);block(331,124,6,10)
   block(304,98,34,4);gate(90,124,15,15,1)
   ward(156,0,244,180);ward(76,83,50,18);ward(126,94,29,10)
   task(341,80,FIRE,8,'Light the remote wick',11,16)
   task(319,119,STEAM,21,'Distill the lower reservoir',18,17)
   hint('A pale strip interrupts the top wire. Melt it into a conducting liquid without covering it in metal.','Lay Salt across the entire ice gap. When it turns mint green, drop Spark on the exposed far left of the upper wire.')
   hint('The first pulse burned a wick. The second needs to boil water through a new wire.','Bridge the opening in the lower orange wire with a thin stroke of Copper. Drop Spark on the lower wire. Repeat after it dims.')
   break
 case 17:
   kit([STONE,SAND,ECHO,MIST,FIRE,SIEVE,SPARK],[155,24,135,235,40,90,14])
   ground(0,111,61);ground(61,151,86);ground(147,113,21)
   ground(191,153,158);ground(349,110,51)
   block(217,41,96,5);block(217,46,6,53);block(307,46,6,53)
   ward(58,101,96,55);ward(210,0,111,105)
   gate(223,99,84,6,1)
   block(331,112,5,32,WOOD);block(331,107,41,7,WOOD)
   ward(292,104,108,52)
   task(105,150,SAND,144,'Multiply sand for the hourglass',21,12)
   task(263,64,DUST,32,'Raise stardust in the tower',28,18)
   task(363,117,FIRE,8,'Send fire across the gap',11,16)
   hint('You have less sand than the altar needs. Keep some for the tower.','Draw a short Echo shelf over the left altar, outside the ward. Drop one small tap of Sand onto it. Save at least five grains.')
   hint('Stardust is sand that has lost its weight. Make another endless sand supply.','Draw Echo directly under the middle tower at the height of the top of the wick. Add Sand. Brush Aether over the pile below the shelf, along its edges, so the dust can rise around it.')
   hint('The wick is out of reach. Aether can carry a flame across a horizontal gap.','Pause. Just left of the right ward, paint Fire beside Aether at the height of the upright timber. A phoenix always flies right.')
   break
 case 18:
   kit([STONE,MIRROR,PRISM,COPPER,SALT,SPONGE,IRON],[130,42,26,68,38,54,55])
   ground(0,143,153);ground(153,157,182);ground(335,101,65)
   block(50,126,1,1,RAY);block(38,127,21,16)
   block(176,94,36,64);block(176,25,36,36)
   block(241,54,59,3,GLASS);block(239,38,3,19);block(300,38,3,19)
   block(242,43,58,11,WATER)
   block(244,141,57,16,WATER);block(238,137,6,20);block(301,137,6,20)
   block(341,63,5,38,WOOD);block(341,64,37,6,WOOD)
   gate(309,50,5,51,1);gate(316,50,5,51,2)
   ward(231,0,75,61);ward(231,94,75,65);ward(307,0,93,160)
   task(270,54,ICE,110,'Freeze the suspended lake',22,17)
   task(270,116,VINE,12,'Grow a vine from below',21,20)
   task(366,74,FIRE,8,'Ignite the far beacon',12,16)
   hint('Glass passes light. Aim a horizontal beam through the opening between the cliffs, then split it below the lake.','Tap Mirror in the low sunbeam just before the central cliff. Turn the rising ray right with another Mirror in the gap. Set a Prism in that beam under the lake.')
   hint('The green arm of a prism starts a vine where it hits water. It grows toward the prism.','Leave a clear line down to the lower pond. A single vine will climb through the open altar.')
   hint('The straight arm carries heat. Both gates need to be open.','The beam must cross the tall wooden post. Rewind if needed and align your upper mirror between the two cliffs.')
   break
 case 19:
   kit([STONE,IRON,MAGNET,COPPER,SPARK,SALT,SIEVE],[68,225,3,85,70,45,60])
   ground(0,138,41);ground(41,159,142);ground(183,148,166);ground(349,97,51)
   block(82,122,54,5);block(202,126,72,4);block(202,110,4,16);block(270,110,4,16)
   block(206,117,64,9,IRON)
   block(154,113,78,5,COPPER);block(228,95,5,22,COPPER)
   block(247,95,9,21,COPPER);block(247,95,64,5,COPPER)
   block(311,72,5,28,WOOD);block(311,71,33,5,WOOD)
   gate(233,96,14,5,1)
   ward(60,61,94,48);ward(197,91,86,41);ward(283,0,117,139)
   task(109,84,IRON,38,'Lift filings to the upper altar',16,20)
   task(335,79,FIRE,8,'Close the circuit with iron',12,17)
   hint('A magnet pulls even through a ward. Its reach is limited. Lift the iron from just below the violet border.','Tap Magnet just above the center of the left ward. Brush Iron at the very top of the open space below the ward. Repeat until the altar fills.')
   hint('The dark filings in the right trough conduct electricity. Suspend them across the gap between the copper prongs.','Place a Magnet just above the middle of the trough ward, between the two copper posts. Once iron piles up across both sides, touch Spark to the exposed wire on the left.')
   break
 case 20:
   kit([STONE,MIST,FIRE,MIRROR,SALT,OIL,SIEVE],[85,300,75,82,130,80,75])
   ground(0,146,159);ground(159,162,137);ground(296,155,53);ground(349,132,51)
   block(53,127,1,1,RAY);block(44,128,21,18)
   gate(94,108,5,38,1)
   block(135,65,6,31,WOOD);block(135,63,27,6,WOOD)
   ward(88,40,75,63)
   // Two optical paths use a shared vertical shaft. The lower one opens last.
   block(189,119,24,43);block(189,29,24,34);block(189,93,24,8)
   gate(201,101,6,18,3)
   block(224,63,6,30,COPPER);block(230,63,16,5,COPPER)
   block(246,65,25,3,ICE);block(245,68,27,4)
   block(271,63,16,5,COPPER);block(287,63,5,30,WOOD)
   ward(214,0,32,99);ward(271,0,129,101)
   block(300,34,4,28);block(337,34,4,28)
   block(304,46,33,13,SAND);gate(304,59,33,4,2)
   block(293,135,4,27);block(345,132,4,23)
   block(352,100,5,29,COPPER);block(357,124,8,5,COPPER)
   block(365,119,22,10,WATER);block(361,129,31,3,COPPER)
   block(360,118,5,6);block(387,117,5,12);block(357,57,37,4)
   ward(349,101,51,79)
   task(155,75,FIRE,8,'Send a phoenix to the wick',10,16)
   task(289,93,FIRE,4,'Ignite the suspended fuse',8,11)
   task(319,91,DUST,38,'Return stardust to the sky',22,17)
   task(374,89,STEAM,38,'Reroute light to the still',18,26)
   hint('The first lock needs a fire that flies sideways. Keep the sunbeam clear below it.','Pause and paint touching patches of Fire and Aether just left of the wick ward, level with the tall wooden post. The phoenix flies right.')
   hint('Sunlight energizes copper. The upper circuit has a break. You can conduct across it with a liquid.','Salt the exposed blue ice until a green bridge forms. Tap Mirror in the sunbeam just left of the cliff, then turn the rising ray into the upper copper post with a second Mirror.')
   hint('The fuse opened a vault of sand. It can return to the sky if you reverse its weight.','Wait for the fire to die down. Sweep Aether across the sloping top of the sand pile, directly under the star. Keep the space above it clear.')
   hint('One light source can power both circuits in turn. Intercept it before it reaches the upper mirror.','Place a third Mirror in the vertical beam at the height of the new lower opening. Let the light shine through to the copper beside the still. Wait for the steam to rise.')
   break
 case 14:
   ground(0,149,48);ground(48,171,307);ground(355,149,45);break
 }
 return l
}
function routes(seed,depth){return shuffle(path[depth],rng(seed+depth*42443))}
function draft(seed,depth,inv){return shuffle(rares.filter(t=>!inv.includes(t)),rng(seed^((depth+1)*0x72ac341))).slice(0,3)}
Object.assign(D,{chamber,titles,trials,themes,path,realms,realm,routes,draft})
})(globalThis.Dust)
