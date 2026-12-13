/* Small, live Codex examples. The same rules run in the examples and chambers. */
(function(D){
'use strict'
const {W,STONE,SAND,WATER,FIRE,STEAM,WOOD,ICE,VENT,FROST,SPORE,VINE,MIST,SALT,BRINE,SNOW,SKY,DUST,CLOUD,SPARK,COPPER,
 WET,MAGNET,IRON,ECHO,RAY,MIRROR,PRISM,SPONGE,NECTAR,POLLEN,BLOOM,AMBER,PHOENIX,SKYSEED,CRYSTAL,DYNAMO,PLATE,BOILER,SLUICE,LIFT,BELT,RETURN}=D
D.experiment=function(w,product){
 const box=(x,y,width,height,t,life=0)=>{
   w.rect(x,y,width,height,t)
   if(life)w.rect(x,y,width,height,life,w.life)
 }
 const pool=(t,depth=22)=>{
   box(117,146,166,5,STONE);box(117,104,5,42,STONE);box(278,104,5,42,STONE)
   box(122,146-depth,156,depth,t)
 }
 const mist=(x,y,width)=>box(x,y,width,4,MIST,225)
 switch(product){
 case 'tempest':
   w.cast('wind',97,109,254,87)
   box(124,51,5,3,SPARK,75);box(225,74,6,52,COPPER)
   box(225,124,78,4,COPPER);box(303,73,6,77,WOOD)
   break
 case 'stargate':case 'snowgate':
   w.cast('gate',125,117,268,94)
   box(168,45,6,115,STONE)
   box(108,59,35,4,CLOUD)
   if(product==='stargate'){mist(119,136,12);box(206,43,115,4,STONE)}
   else box(119,94,13,3,FROST)
   break
 case 'solar':
   for(let x=127;x<=184;x+=19){
     box(x,106,2,65,VINE)
     box(x-2,102,6,4,BLOOM)
   }
   box(239,70,7,75,WOOD);box(246,70,56,6,WOOD)
   w.cast('sun',147,87)
   break
 case PLATE:
   box(130,63,31,4,CLOUD);box(110,114,70,3,PLATE)
   box(110,117,143,3,COPPER);box(253,75,3,45,COPPER);box(256,75,47,3,WOOD)
   break
 case SLUICE:case BOILER:
   box(100,128,1,1,DYNAMO);box(101,127,72,3,COPPER)
   box(173,126,62,4,product)
   box(173,76,4,50,STONE);box(231,76,4,50,STONE)
   box(178,93,52,29,product===SLUICE?SAND:WATER)
   box(176,159,106,4,BELT)
   break
 case LIFT:
   box(200,151,1,1,LIFT);box(200,152,98,3,COPPER);box(298,153,1,1,DYNAMO)
   box(114,132,80,4,BELT);box(127,78,60,38,SAND)
   box(211,124,63,4,RETURN);box(204,50,54,4,BELT)
   break
 case ICE:
   pool(WATER);box(194,57,12,3,FROST);break
 case SNOW:
   pool(WATER,12);box(122,146,156,2,VENT);box(124,40,152,4,FROST);break
 case CLOUD:
   box(124,40,152,3,FROST);mist(124,118,152);break
 case SKY:case DUST:
   pool(product===SKY?WATER:SAND);box(92,42,216,3,STONE)
   for(let x=131;x<255;x+=27)mist(x,120,18)
   break
 case PHOENIX:
   for(let y=76;y<146;y+=30){
     mist(143,y,13);box(143,y-10,13,4,FIRE,95)
   }
   box(223,45,7,111,WOOD);box(230,45,59,5,WOOD);break
 case VINE:
   pool(WATER);for(let x=136;x<270;x+=32)box(x,65,3,1,SPORE)
   break
 case BLOOM:
   for(let x=136;x<270;x+=32){box(x,105,3,66,VINE);box(x-5,105,13,2,VINE);box(x-5,48,13,3,NECTAR)}
   break
 case NECTAR:
   pool(WATER);box(129,73,142,5,POLLEN,320);break
 case AMBER:
   pool(NECTAR);box(123,119,154,5,FIRE,90);break
 case WET:
   pool(WATER);box(156,78,6,46,SPONGE);box(156,78,90,6,SPONGE);box(240,42,6,36,SPONGE);break
 case BRINE:
   pool(ICE);box(130,58,140,5,SALT);break
 case COPPER:
   box(85,127,121,5,COPPER);box(201,73,5,55,COPPER);box(201,73,100,5,COPPER)
   box(301,60,6,79,WOOD);box(92,69,9,4,SPARK,75);break
 case PRISM:
   box(68,130,1,1,RAY);box(95,127,5,7,MIRROR);box(93,80,5,5,MIRROR)
   box(199,78,6,8,PRISM);box(289,57,6,52,WOOD);pool(WATER)
   box(168,52,60,2,D.GLASS);box(168,41,60,11,WATER);box(166,38,2,16,STONE);box(228,38,2,16,STONE)
   break
 case IRON:
   for(let x=154;x<270;x+=48){box(x,84,1,1,MAGNET);box(x-16,122,33,6,IRON)}
   break
 case ECHO:
   box(161,91,78,5,ECHO);box(176,54,48,2,SAND);break
 case SPARK:
   box(139,68,122,4,CLOUD);box(145,43,110,3,SPARK,75);box(130,142,140,4,COPPER);break
 case SKYSEED:
   box(118,40,164,4,STONE)
   for(let x=136;x<270;x+=32){box(x,86,3,1,SPORE);mist(x-2,125,7)}
   break
 case CRYSTAL:
   box(100,145,200,5,STONE)
   for(let x=130;x<280;x+=35){box(x,144,3,1,SPORE);box(x,65,3,1,FROST)}
   break
 }
}
})(globalThis.Dust)
