'use strict';
const fs=require('fs'),path=require('path');
process.chdir(__dirname);fs.mkdirSync('dist',{recursive:true});
const read=n=>fs.readFileSync('src/'+n,'utf8');
const plates=Array.from({length:10},(_,j)=>'data:image/webp;base64,'+fs.readFileSync('src/plates/'+j+'.webp').toString('base64'));
const scripts=['cues','score','synthesis','geometry','light','shaders','lantern','theatre','player'].filter(n=>fs.existsSync('src/'+n+'.js')).map(n=>read(n+'.js')).join('\n');
let html=fs.existsSync('src/player.html')?read('player.html'):'<!doctype html><meta charset="utf-8"><style>body{background:black;margin:0}</style><canvas id="film"></canvas>\n<script>/*CODE*/;window.light=lantern(document.querySelector("canvas"));light.resize(960,540);light.draw(0);</script>';
fs.writeFileSync('dist/The-Handoff.html',html.replace('/*CODE*/',()=>scripts.replace('/*PLATES*/[]',()=>JSON.stringify(plates))));
console.log('The Handoff ready: dist/The-Handoff.html');

