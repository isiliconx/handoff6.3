'use strict';
const fs=require('fs');
const code=['cues','score','synthesis'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
const {HOME,SR,QUARTER,ensemble,arrange,NAMES,second}=new Function(code+'\nreturn {HOME,SR,QUARTER,ensemble,arrange,NAMES,second}')();
fs.mkdirSync('render',{recursive:true});
const route=process.argv[2]?JSON.parse(process.argv[2]):HOME;
const notes=arrange(route),next=ensemble();
const file=Buffer.alloc(44+QUARTER*120*4);file.write('RIFF');file.writeUInt32LE(file.length-8,4);
file.write('WAVEfmt ',8);file.writeUInt32LE(16,16);file.writeUInt16LE(1,20);file.writeUInt16LE(2,22);
file.writeUInt32LE(SR,24);file.writeUInt32LE(4*SR,28);file.writeUInt16LE(4,32);file.writeUInt16LE(16,34);
file.write('data',36);file.writeUInt32LE(file.length-44,40);
let peak=0,pos=44;
for(let b=0;b<120;b++){
 const [L,R]=next(b,route);
 for(let i=0;i<L.length;i++){
  peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]));
  file.writeInt16LE(Math.round(32767*L[i]),pos);file.writeInt16LE(Math.round(32767*R[i]),pos+2);pos+=4;
 }
}
fs.writeFileSync('render/Madrigal-in-D.wav',file);
fs.writeFileSync('render/parts.csv','seat,role,beat,seconds,sounding_midi,length,articulation\n'+notes.map(e=>[NAMES[e.ch],e.role?'inner '+e.role:'cantus',e.b,e.start.toFixed(4),e.n,e.length.toFixed(4),e.pluck?'pizzicato':e.legato?'legato':'attack'].join(',')).join('\n'));
console.log({peak,samples:(file.length-44)/4,noteCount:notes.length,seconds:(file.length-44)/4/SR});
