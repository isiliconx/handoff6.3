'use strict';
// Print the miniature piano roll from the concert-pitch performance data.
const fs=require('node:fs');
const path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const rows=fs.readFileSync('render/parts.csv','utf8').trim().split(/\r?\n/).slice(1).map(line=>{
  const [name,role,,t,n,k]=line.split(',');
  return {name,melody:role==='cantus',t:+t,n:+n,k:+k};
});
const out=[],put=line=>out.push(line);
const names=['Clarinet','Violin I','Violin II','Viola','Cello'];
const x=t=>174+13.6*t, fix=n=>Number(n.toFixed(2));
put('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1230 360" role="img" aria-labelledby="name desc">');
put('<title id="name">Madrigal in D · the path of the phrase</title>');
put('<desc id="desc">One row per instrument. Gold notes carry the melody and silver notes accompany it. Time runs left to right.</desc>');
put('<rect width="1230" height="360" fill="#10131b"/>');
put('<g font-family="Georgia,serif" fill="#ffe6bc">');
put('<text x="32" y="45" font-style="italic" font-size="26">Madrigal</text>');
for(let b=0;b<=30;b++){
  let xx=fix(x(2.5*b));
  put(`<line x1="${xx}" x2="${xx}" y1="66" y2="334" stroke="#b7c8dc" stroke-opacity="${b%6===0?.25:.075}"/>`);
  if(b%6===0)put(`<text x="${xx}" y="44" text-anchor="middle" font-size="17" fill="#bacada" font-family="monospace">${b===30?'1:15':b===24?'1:00':'0:'+String(b*2.5).padStart(2,'0')}</text>`);
}
for(let [i,name] of names.entries()){
  let yy=94+53*i,notes=rows.filter(n=>n.name===name),pitches=notes.map(n=>n.n);
  let low=Math.min(...pitches),high=Math.max(...pitches);
  put(`<text x="33" y="${yy+7}" font-size="22" fill="#f6e9d8">${name}</text>`);
  for(let e of notes){
    let y=yy+17-34*(e.n-low)/(high-low),h=e.melody?5.2:3.4;
    put(`<rect x="${fix(x(e.t))}" y="${fix(y-h/2)}" width="${fix(Math.max(1.7,13.6*e.k-.85))}" height="${h}" rx="1.4" fill="${e.melody?'#ffcf83':'#8095ac'}"/>`);
  }
}
put('</g></svg>');
fs.mkdirSync('preview',{recursive:true});
fs.writeFileSync('preview/score.svg',out.join('\n')+'\n');
