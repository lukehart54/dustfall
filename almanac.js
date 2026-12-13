/* Daily Drift presentation. All text and icons are derived from the same
   room descriptors that run the physics, including multi-power finales. */
(function(D){
'use strict'
const {icon}=D
const climates=['grove','vault','forge'],tiers=['Opening','Ascent','Finale']
function trail(goals,stage,sz=20){
 return '<span class="recipeTrail">'+goals.map((g,i)=>{
   const state=stage===i?'here':stage>i?'done':''
   return (i?'<i></i>':'')+'<span class="'+state+'" title="'+g.label+'">'+icon(g.t,sz)+'</span>'
 }).join('')+'</span>'
}
function card(l,i,locked,score,resume,updated,stars){
 const powers=Object.keys(l.charges),tone=D.powers[l.power].color
 const action=updated?'Rebuilt':locked?'Locked':resume?'Resume':score?'Replay':'Play'
 const label=[l.title,tiers[i],action,'Par '+l.par,...l.goals.map(g=>g.label)].join('. ')
 const badge=score?stars(score.stars):'<em>'+action+(locked?'':icon('next',12))+'</em>'
 return '<button class="choice dailyChoice driftCard '+(locked?'sealed':score?'cleared':'ready')+'" data-index="'+i+'" aria-label="'+label+'" style="--tone:'+tone+'" '+(locked?'disabled':'')+'>'+
   '<span class="vista '+climates[i]+'"><span class="tier">0'+(i+1)+' · '+tiers[i]+'</span><span class="sigils">'+
   powers.map(k=>'<span>'+icon(k,powers.length>1?24:30)+'</span>').join('')+'</span></span>'+
   '<span class="driftName">'+l.title+'</span>'+
   '<small>'+(powers.length===1?D.powers[l.power].name:powers.length+' powers')+' · Par '+l.par+'</small>'+
   trail(l.goals,-1,21)+'<span class="cardResult">'+(locked?icon('lock',15):'')+(updated?'<em>Rebuilt</em>':badge)+'</span></button>'
}
function checklist(w){
 const list=w.goals.map((g,i)=>{
   const here=i===w.stage,done=i<w.stage
   return '<div class="row '+(here?'current':'')+'">'+icon(g.t,24)+'<span>'+g.label+'</span>'+
     (done?icon('check',19):'<b>'+(here?g.n+' / ':'')+g.max+'</b>')+'</div>'
 }).join('')
 const abilities=Object.keys(w.charges).map(k=>{
   const p=D.powers[k]
   return '<div class="row">'+icon(k,25)+'<span><h3>'+p.name+' · '+w.charges[k]+' left</h3><p>'+p.desc+'</p></span></div>'
 }).join('')
 return '<p>Complete the altars in order. Gold gates open when you finish the matching step.</p><div class="panel">'+list+'</div><div class="fieldbook">'+abilities+'</div>'
}
function week(daily,records){
 const parts=[]
 for(let day=daily.day-6;day<=daily.day;day++){
   const today=day===daily.day
   const results=today?daily.best:records.driftLog?.[day]
   const stars=results?.reduce((n,r)=>n+(r?.stars||0),0)||0
   const cleared=results?.every(Boolean)||day<=records.lastDaily&&day>records.lastDaily-(records.streak||0)
   const moon=today?daily.eclipse?.moves:records.eclipseLog?.[day]
   const weekday=new Date(day*86400000).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short'})
   parts.push('<span class="'+(moon?'moon ':'')+(today?'today ':'')+(cleared?'won':stars?'started':'')+'" aria-label="'+weekday+(cleared?' complete':'')+', '+stars+' stars'+(moon?', Eclipse sealed in '+moon+' strokes':'')+'">'+
     '<i>'+(stars===9?icon('star',17):cleared?icon('check',15):stars?icon('crystal',12):'')+'</i>'+weekday+'</span>')
 }
 return '<div class="week">'+parts.join('')+'</div>'
}
function flowReport(w){
 const {goals,stage,testLog:log}=w
 const rows=goals.map((g,i)=>{
   const locked=i>stage,ok=g.last>=g.max
   const bars=log.map((beat,j)=>{
     const n=beat[i],state=n==null?'off':n>=g.max?'full':n?'some':'dry'
     const amount=Math.min(100,Math.round(n/g.max*100))
     return '<i class="'+state+'" style="--volume:'+amount+'%" title="'+(j+1)+'s · '+(n==null?'Locked':n+' / '+g.max)+'"></i>'
   }).join('')
   return '<div class="row">'+icon(g.t,22)+'<span>'+g.label+'</span><b>'+(locked?'Locked':(g.last??0)+' / '+g.max)+'</b>'+
     icon(locked?'lock':ok?'check':'reset',16)+'</div><div class="flowBars">'+bars+'</div>'
 }).join('')
 return '<div class="panel flowReport">'+rows+'<div class="axis"><span>1s</span>Green meets the target<span>'+log.length+'s</span></div></div>'
}
function diagnosis(w){
 const g=w.goals.slice(0,w.stage+1).find(g=>g.best<g.max)
 if(g)return g.best?g.label+' peaked at '+g.best+' per second. Its target is '+g.max+'.':'The '+g.label+' altar received nothing. Check the path from the source.'
 if(!w.bestBeats)return 'Each altar met its target at least once. Line up three green columns in a row.'
 return 'All three ran together for '+w.bestBeats+' of 3 seconds. Look for gaps in the green bars.'
}
D.almanac={card,trail,checklist,week,tiers,flowReport,diagnosis}
})(globalThis.Dust)
