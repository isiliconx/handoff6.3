'use strict';
const fs=require('fs');
const code=['cues','score'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
const {HOME,arrange,NAMES}=new Function(code+'\nreturn {HOME,arrange,NAMES}')();
const route=process.argv[2]?JSON.parse(process.argv[2]):HOME;
const events=arrange(route),PPQ=480,buf=Buffer.from.bind(Buffer),u32=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255],u16=n=>u32(n).slice(2);
const varuint=n=>{let l=[n&127];while((n>>>=7)>0)l.unshift(128|(n&127));return l};
const meta=(id,s)=>[255,id,...varuint(Buffer.byteLength(s)),...buf(s)];
const chunk=(name,ar)=>buf([...buf(name),...u32(ar.length),...ar]);
function track(name,list){
 list.sort((a,b)=>a[0]-b[0]);
 let stream=[0,...meta(3,name)],tick=0;
 for(let [t,...msg] of list){
    let now=Math.round(t*PPQ);
    stream.push(...varuint(now-tick),...msg);tick=now;
 }
 stream.push(...varuint(120*PPQ-tick),255,47,0);
 return chunk('MTrk',stream);
}
let parts=[chunk('MThd',[0,1,0,6,...u16(PPQ)]),
 track('The Handoff: Madrigal in D',[[0,255,81,3,...u32(625000).slice(1)],[0,255,88,4,4,2,24,8],[0,255,89,2,255,1],
 ...route.map(([b,s])=>[b,...meta(6,NAMES[s]+' takes the theme')])])];
for(let seat=0;seat<5;seat++){
 let program=[71,40,40,41,42][seat],pan=[61,22,96,45,85][seat];
 let list=[[0,192+seat,program],[0,176+seat,10,pan]],art='';
 let notes=events.filter(e=>e.ch===seat);
 for(let [i,e] of notes.entries()){
   let type=e.pluck?'pizz.':'arco';
   if(type!==art&&seat!==0){list.push([e.b,...meta(1,type)]);art=type}
   if(e.role===0&&(!i||notes[i-1].role!==0))list.push([e.b,...meta(6,'Cantus')]);
   let end=Math.min(e.b+e.k,notes[i+1]?.b??120);
   let velocity=Math.round(Math.min(122,23+e.d*91));
   list.push([e.b,144+seat,e.n,velocity],[end,128+seat,e.n,0]);
 }
 parts.push(track(NAMES[seat],list));
}
fs.mkdirSync('render',{recursive:true});
fs.writeFileSync('render/Madrigal-in-D.mid',Buffer.concat(parts));
console.log('Type 1 MIDI: five parts and a conductor track; '+events.length+' notes; 480 PPQ; 96 bpm.');
