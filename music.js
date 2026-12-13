/* Dustfall's original score. Pitches are in concert pitch, one token per
   attack. Each dash holds an eighth note, dots are rests, | separates bars. */
(function(D){
'use strict'
function note(s){
 return 12*(+s.at(-1)+1)+({C:0,D:2,E:4,F:5,G:7,A:9,B:11})[s[0]]+(s[1]==='#'?1:0)
}
// Bass followed by the four strings of the accompaniment. Voicings keep
// common tones between adjacent bars and leave room for the tune above.
const voicings={
 G:'G2 D3 B3 D4 G4',GB:'B2 G3 B3 D4 G4',G9:'G2 D3 A3 B3 D4',G6:'G2 E3 B3 D4 G4',
 C:'C3 G3 C4 E4 G4',C9:'C3 G3 C4 D4 E4',CB:'B2 G3 C4 E4 G4',CE:'E2 G3 C4 E4 G4',
 Am:'A2 E3 A3 C4 E4',Am7:'A2 G3 A3 C4 E4',Em:'E2 B3 E4 G4 B4',Em7:'E2 G3 B3 D4 E4',
 Bm:'B2 F#3 A3 D4 F#4',B7:'B2 A3 B3 D#4 F#4',
 D:'D3 A3 D4 F#4 A4',D9:'D3 A3 D4 E4 F#4',Ds:'D3 A3 C4 D4 G4',DF:'F#2 A3 D4 F#4 A4',
 A:'A2 E3 A3 C#4 E4',As:'A2 E3 A3 D4 E4',AC:'C#3 E3 A3 C#4 E4',Fsm:'F#2 A3 C#4 E4 A4',
 F:'F2 A3 C4 F4 A4',F7:'F2 A3 C4 E4 A4',Dm:'D3 A3 C4 F4 A4',Gs:'G2 G3 C4 D4 F4'
}
for(const k in voicings)voicings[k]=voicings[k].split(' ').map(note)
const songs=[]
function song(title,scene,bpm,meter,style,parts){
 const sections=parts.map(([lead,energy,chords,line])=>{
   const bars=line.split('|').map(s=>s.trim()),changes=chords.split(' ')
   if(bars.length!==changes.length)throw Error(title+' phrase length')
   return {lead,energy,bars:bars.map((bar,i)=>{
     let at=0
     const melody=[]
     for(const token of bar.split(/ +/)){
       if(!token)continue
       if(token[0]==='.'){at+=token.length;continue}
       const key=token.replace(/-+$/,'')
       const n=note(key),len=token.length-key.length+1
       if(!Number.isFinite(n))throw Error(token)
       melody.push([at,n,len]);at+=len
     }
     if(at>meter||!voicings[changes[i]])throw Error(title+' '+bar)
     return {chord:voicings[changes[i]],melody}
   })}
 })
 songs.push({title,scene,bpm,meter,style,sections})
}
const brook='G9 D Em7 C9 GB Am7 C9 D'
const brookTune='B4-- A4 G4- D4 E4 | F#4--- . D4 G4 A4 | B4- E5- D5-- B4 | G4---- . E4 G4 | A4 B4- G4 D4-- E4 | C5-- B4 A4- E4- | G4- E4 D4- E4 G4- | A4---- . D4 A4'
song('Where the Brook Bends','Verdant Deeps',93,8,'brook',[
 ['harp',0,'G9 C9 G9 D','D4 G4 A4 B4- . D5- | E5-- D5 B4- G4- | . D4- G4 A4- B4- | A4--- . D4 E4 F#4'],
 ['flute',1,brook,brookTune],
 ['keys',2,'Em7 Bm C GB Am7 Em7 C9 Ds',
  'G4- B4 D5- E5-- | F#5-- D5 B4- A4- | G4 E4 G4- C5- D5- | B4----- D4 G4 | C5- B4 A4- C5 E5- | D5-- B4 G4-- E4 | E4 G4- C5 B4- G4- | A4--- . G4 A4 B4'],
 ['flute',2,brook,'D5-- B4 A4 G4- A4 | F#4--- . D4 G4 A4 | B4 E5- G5 E5-- D5 | B4 G4--- . E4 G4 | A4 B4- G4 D4-- E4 | C5-- B4 A4- E4- | G4 E4- D4 E4- G4- | A4----- . D4'],
 ['bell',0,'C9 GB Am7 G6 C9 Em7 Ds D','E5--- D5- B4- | . G4- A4 B4-- | C5- E5--- G5- | D5---- | . G4 B4- E5-- | D5-- B4 G4-- | A4- G4- E4- C4- | D4-----'],
 ['harp',1,'G9 D Em7 C9 Am7 D G6 G9','B4-- A4 G4- D4 E4 | F#4-- D4 A4-- | . B4 D5 E5- D5 B4- | G4--- E4- G4- | A4- C5- B4- G4- | A4- F#4- D4-- E4 | G4----- D4- | G4---']
])
song('Lanterns in the Rain','Violet Vaults',76,6,'rain',[
 ['keys',0,'Bm G9 D A Bm G6 Em7 As','F#4- A4 D5-- | . B4- A4 G4- | F#4 A4- E4 F#4- | C#4---- | D4 F#4 B4 D5- A4 | B4-- G4- D4 | E4- G4 A4- B4 | A4----'],
 ['bell',1,'D AC Bm Fsm G D9 Em7 A','A4 D5 E5 F#5-- | E5- C#5 A4-- | B4-- . F#4 A4 | C#5---- | B4 E5- D5 B4- | A4-- F#4- D4 | G4 A4 B4 E5- D5 | C#5----'],
 ['flute',2,'Bm G9 D A Bm G6 Em7 A','F#4- A4 D5-- | . B4- A4 G4- | F#4 A4- E4 F#4- | C#4---- | D4 F#4 B4 D5- A4 | B4-- G4- D4 | E4- G4 A4- B4 | A4----'],
 ['keys',1,'G DF Em7 Bm G9 D As A','D5-- B4 A4- | F#4-- . D4 E4 | G4-- B4 D5- | F#5---- | G5- E5 D5- B4 | F#4 A4- D5-- | E5--- D5- | C#5-- A4-'],
 ['flute',0,'D AC Bm Fsm G9 DF Em7 As','A4 D5 E5 F#5-- | E5- C#5 A4-- | B4-- . F#4 A4 | C#5---- | B4- D5 G5- E5 | F#5-- A4-- | G4-- E4 F#4- | E4----']
])
const fire='C CE F7 G Am7 Em7 F G'
song('Applewood & Ash','Sun Forge',102,8,'hearth',[
 ['lute',1,fire,'E4 G4- C5 G4- E4- | . G4 A4 G4- E4 D4- | F4- A4 C5- D5- A4 | B4--- . G4 E4 D4 | C4 E4- A4 E4- C5- | . B4 D5- B4- G4- | A4 G4 F4- E4 F4 G4- | D4---- G4 A4 B4'],
 ['reed',2,'C G Am7 F7 Dm CE F G','C5- E5- D5 C5 G4- | B4- G4- . G4 A4 B4 | C5- A4 C5- E5 D5- | A4---- . C4 E4 | F4- A4- C5 B4 A4- | G4- E4 G4--- C5 | A4- F4 G4 A4- C5- | B4--- G4--'],
 ['harp',0,'Am Em7 F7 C Dm Am7 F Gs','A4-- C5 E5-- | D5- B4-- G4- | A4-- E4 F4- G4- | E4---- | D4 F4- A4 C5- A4- | E5---- . D5- | C5--- A4- F4- | G4----'],
 ['flute',2,fire,'E4 G4- C5 G4- E4- | . G4 A4 G4- E4 D4- | F4- A4 C5- D5- A4 | B4--- . G4 E4 D4 | C4 E4- A4 E4- C5- | . B4 D5- B4- G4- | A4 G4 F4- E4 F4 G4- | D4---- G4 A4 B4'],
 ['lute',1,'C GB Am7 G F G C C9','C5- E5 G5- E5 C5- | D5- B4- . G4 A4 G4 | E4- A4 C5--- B4 | G4--- . E4 F4 G4 | A4-- G4 E4- F4- | D4- G4- B4-- G4 | C5--- E4 G4- | C4---']
])
const mill='D G9 D A Bm G6 A D'
const millTune='F#4 A4- D5- A4 | B4- A4 G4-- | . A4 D5 F#5- E5 | C#5-- A4- | F#4 B4 D5 B4- A4 | G4- E4 D4- B3 | C#4 E4- A4- G4 | F#4--- D4-'
song('The Little Waterwheel','Clockwork Caverns',88,6,'mill',[
 ['lute',1,mill,millTune],
 ['reed',2,'G D Em7 A G DF Em7 A','B4-- D5 G5- | F#5- D5 A4-- | G4 B4- E5- B4 | C#5--- A4- | B4- A4 G4- D4 | F#4 A4- D5-- | E5- D5 G4 A4 B4 | A4----'],
 ['keys',1,mill,'F#4- A4 D5- A4 | B4-- . G4 A4 | D5- A4 F#5-- | E5- C#5 A4- | B4- F#4 D5- B4 | G4-- E4 D4- | E4 A4 C#5 A4- G4 | F#4----'],
 ['bell',0,'Bm Fsm G D Em7 Bm As A','D5--- B4- | A4- F#4- E4- | D4 E4 G4 B4-- | A4---- | E5--- B4- | F#5-- D5-- | E5- D5 A4-- | . . . A4 G4 E4'],
 ['flute',2,mill,millTune],
 ['harp',0,'G D A D','B4- G4 . D4 E4 | F#4 A4- D5- A4 | E5- C#5 A4-- | D5---']
])
song('A Pocketful of Stars','Daily Eclipse',80,8,'stars',[
 ['bell',0,'Em7 C9 G9 D Em7 C9 Am7 B7','B4- E5--- . G5 | E5-- D5 B4-- | A4 B4- D5- G4-- | F#4---- | B4- G4- E4 B4- G4 | C5--- G4- E4- | A4- C5 E5- D5 C5- | B4----'],
 ['keys',1,'C9 G Am7 Em7 C GB Am7 D','E4- G4- B4- C5- | D5---- . G4 B4 | C5-- A4 E4-- D4 | E4--- B3- D4- | E4 G4- C5- B4 G4- | D5--- G4--- | A4-- B4 C5- E5- | D5---- A4-'],
 ['flute',2,'Em7 C9 G9 D Em7 C9 Am7 B7','B4 E5--- D5 B4- | G4---- . E4- | D4 G4- A4 B4- D5- | A4---- D4- | B4- G4- E4 B4- G4 | C5--- G4- E4- | A4- C5 E5- D5 C5- | B4----'],
 ['harp',1,'Em7 G9 C9 Am7 Em7 C9 B7 Em','B4--- G4-- | . A4 B4- D5-- | E5-- G5- E5 D5- | C5---- A4- | G4- E4-- B3- D4 | E4 G4- C5- B4- G4 | F#4- D#4- B3-- | E4-----']
])

// Build a fixed performance once. Subtle timing and dynamics are part of
// the score. No calls to the puzzle simulation's random generator.
function performanceFor(song){
 if(song.events)return song
 const {bpm,meter,style}=song
 const tick=30/bpm,events=[]
 let state=1337,bar=0
 const human=()=>((state=Math.imul(48271,state)>>>0)/4294967296)-.5
 const lilting=meter===6,pick=style==='hearth'||style==='mill'
 const strum=style==='rain'?'keys':style==='stars'?'harp':'guitar'
 const swing=pick?.092:style==='brook'?.048:0
 for(const {lead,energy,bars} of song.sections){
   for(const [j,{chord:c,melody}] of bars.entries()){
     const closing=j===bars.length-1
     const play=(voice,i,n,d,v,pan,lag=0)=>{
       const when=(bar*meter+i+(i%2===1?swing:0))*tick+lag+human()*.022
       events.push({voice,time:Math.max(0,when),n,d:d*tick,v:v*(1+human()*.14),pan})
     }
     const beat=meter/2,soft=energy===0?.77:1
     play('bass',0,c[0],beat-0.26,.84*soft,-.04)
     if(energy||j%2===0)play('bass',beat,energy===2&&j%2?c[0]+12:c[0],beat-.75,.62*soft,-.04)
     const pattern=lilting?(bar%2?[1,2,4,2,3,2]:[1,3,2,4,3,2]):
       (bar%2?[1,2,3,4,2,3,4,3]:[1,3,2,4,1,2,4,3])
     for(let i=0;i<meter;i++){
       if(closing&&i>=meter-2||!energy&&[2,meter-1].includes(i))continue
       const degree=pattern[i]
       play(strum,i,c[degree],2.4,(i===0?.61:i%beat===0?.53:i%2?.34:.42)*soft,-.34)
     }
     if(energy>0||style==='stars'||style==='rain'){
       for(const k of [2,3,4])play('bow',0,c[k],meter-.22,(energy===2?.33:.225),k===2?-.31:.41)
     }
     if(energy===2){
       // Rolled off-beat answers, alternating with the lead.
       for(const i of [1,beat+1])if(!closing)
         for(const k of [2,3,4])play(pick?'guitar':'keys',i,c[k],1.7,.27,.44,k*.016)
     }
     if(energy&&style!=='stars'&&style!=='rain'){
       for(const i of [0,beat]){
         play('foot',i,48,1.2,i?.44:.65,-.08)
         if(!closing)play('brush',i+beat-1,60,.5,.32,.38)
       }
       if(energy===2&&!closing)for(const i of lilting?[1,3,4]:[1,3,5,7])play('seed',i,60,.32,.36,-.52)
     }
     for(const [i,n,len] of melody){
       const legato=lead==='flute'||lead==='reed'
       play(lead,i,n,legato?len*.89:Math.max(1.6,len+.6),.88+(len>1?.09:0)-(n>76?.14:0),.08)
     }
     if(energy&&j%2===1&&!closing&&lead!=='bell'){
       // Short replies of glass and wood above the last note.
       play('bell',meter-2,c[3]+12,1.7,.36,.45)
       play('bell',meter-1,c[2]+12,2.2,.26,.43)
     }
     bar++
   }
 }
 song.duration=bar*meter*tick
 song.events=events.sort((a,b)=>a.time-b.time)
 return song
}
D.songs=songs
D.performanceFor=performanceFor
})(globalThis.Dust)
