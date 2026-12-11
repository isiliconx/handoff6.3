'use strict';
const fs=require('fs'),assert=require('node:assert/strict');
const code=['cues','score','synthesis'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
const {HOME,arrange,NAMES,choose,second,camera,cue,ensemble}=new Function(code+'\nreturn {HOME,arrange,NAMES,choose,second,camera,cue,ensemble}')();
const out={scoreLengthSeconds:120*second,voiceCounts:[],checks:0,transfers:[],interrupted:0,peakCameraError:0,peakAudioDiff:0};
let notes=arrange(HOME);
for(let id=0;id<5;id++){
 let line=notes.filter(n=>n.ch===id);
 for(let j=1;j<line.length;j++)assert.ok(line[j].b+1e-5>=line[j-1].b+line[j-1].k,'Overlapping notation in '+NAMES[id]+' at '+line[j].b);
 out.voiceCounts.push({name:NAMES[id],count:line.length,lead:line.filter(e=>!e.role).length,low:Math.min(...line.map(e=>e.n)),high:Math.max(...line.map(e=>e.n))});
}
function check(route){
 assert.ok(route.length>0&&route[0][0]===0);
 for(let k=1;k<route.length;k++)assert.ok(route[k][0]>route[k-1][0]&&route[k][1]!==route[k-1][1]);
 let events=arrange(route);
 for(let e of events){
   assert.ok(e.start>=0&&e.start<75&&e.length>0&&e.n>=[50,55,55,48,36][e.ch]);
   if(!e.role)assert.equal(e.ch,route[cue(e.start,route)][1]);
 }
 out.checks++;
}
check(HOME);
for(let s=0;s<75;s+=.28125){
 for(let to=0;to<5;to++){
   let q=choose(HOME,s,to);
   if(!q)continue;
   let {plan,start}=q;check(plan);
   let cam=camera(s,HOME),edited=camera(s,plan),delta=Math.hypot(...cam.eye.map((x,i)=>x-edited.eye[i]));
   out.peakCameraError=Math.max(delta,out.peakCameraError);
   if(delta>1e-4)out.interrupted++;
   assert.equal(plan[cue(start*second+.001,plan)][1],to);
 }
}
for(let from=0;from<5;from++){
 for(let to=0;to<5;to++){
   if(from===to)continue;
   let plan=choose([[0,from],...HOME.slice(1).filter(([b,id])=>b!==16||id!==from)],2.78,to).plan;
   let time=plan[1][0]*second;
   let after=camera(time+1.44,plan);
   assert.equal(after.id,to);
   let before=camera(time-1.6,plan);assert.equal(before.id,from);
   for(let s=time-1.62;s<time+1.6;s+=1/24){
     let c=camera(s,plan);
     assert.ok([...c.F,...c.eye,c.bank].every(Number.isFinite));
     assert.ok(Math.hypot(...c.F.map((x,i)=>x-c.eye[i]))>.07);
   }
   out.transfers.push([NAMES[from],NAMES[to],time]);
 }
}
let original=ensemble(),modified=ensemble(),choice=choose(HOME,4.04,4);
for(let b=0;b<18;b++){
 let [a]=original(b,HOME),[v]=modified(b,b<8?HOME:choice.plan);
 let sum=0,mx=0;
 for(let i=0;i<a.length;i++){
   let d=Math.abs(a[i]-v[i]);mx=Math.max(mx,d);sum+=d*d;
 }
 if(b<choice.start-1)assert.ok(mx<.000001);
 if(b>=choice.start&&b<15)out.peakAudioDiff=Math.max(out.peakAudioDiff,Math.sqrt(sum/a.length));
}
assert.ok(out.peakAudioDiff>.02);assert.ok(out.peakCameraError<.00001);
console.log(JSON.stringify(out,null,2));
