// All maps are drawn in memory. The small figure is a shadow portrait inside the cup.
function atelierLight(seed=7749){
 let rng=rand(seed),c=document.createElement('canvas');c.width=2400;c.height=1400;
 let g=c.getContext('2d');
 function wash(x,y,r,rgb,alpha=1,iris=false){
   let a=g.createRadialGradient(x,y,0,x,y,r);
   a.addColorStop(0,'rgba('+rgb+','+alpha+')');
   if(iris){a.addColorStop(.71,'rgba('+rgb+','+alpha*.86+')');a.addColorStop(.84,'rgba('+rgb+','+alpha+')');}
   a.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);
 }
 g.fillStyle='#070910';g.fillRect(0,0,2400,1400);
 wash(1050,840,1250,'101,45,23',.52);wash(1910,280,1050,'26,85,119',.69);
 wash(430,655,845,'65,46,40',.65);
 let back=document.createElement('canvas');back.width=c.width;back.height=c.height;
 let h=back.getContext('2d');
 for(let i=0;i<60;i++){
   let x=i*41,y=317+160*sin(i*.087);
   h.fillStyle='rgba(15,5,7,.66)';h.fillRect(x+3,-10,30,1450);
   h.fillStyle=i%3?'rgba(113,67,41,.22)':'rgba(58,91,114,.35)';h.fillRect(x+2,-10,6,1450);
   h.fillStyle='rgba(136,89,47,.32)';h.fillRect(x+12,y,1,860);
 }
 let lights=[];
 for(let k=0;k<3;k++){
  for(let j=0;j<3;j++){
   h.lineWidth=[87,4,10][j];h.strokeStyle=['#130f14','#a17145','#4e3428'][j];h.beginPath();
   for(let x=-5;x<=2405;x+=10){let y=246+328*k+106*cos(x*.00265-.12)+[0,-39,36][j];h.lineTo(x,y)}
   h.stroke();
  }
  for(let i=0;i<19;i++){
    let x=124*i+70,y=246+328*k+106*cos(x*.00265-.12)-25;
    h.fillStyle='#0b0b13';h.fillRect(x-14,y-95,28,120);
    h.fillStyle='#865431';h.fillRect(x-10,y-135,5,151);
    h.fillStyle='#472d19';h.fillRect(x-17,y-38,34,18);
    for(let j=-1;j<=1;j++){
      let br=rng();lights.push([x+j*20,y-94+abs(j)*21,9+17*br,.07+.38*br,i<11]);
    }
  }
 }
 for(let i=0;i<500;i++){
   let x=rng()*2400,y=rng()*1230;
   if(rng()<.06)lights.push([x,y,rng()*42+15,.12+rng()*.33,rng()<.51]);
   else{h.fillStyle='rgba(232,171,102,'+rng()*.145+')';h.fillRect(x,y,rng()*6+2,5+rng()*92);}
 }
 g.filter='blur(16px)';g.globalAlpha=.80;g.drawImage(back,0,0);g.filter='none';g.globalAlpha=1;
 g.globalCompositeOperation='lighter';
 for(let [x,y,r,p,w] of lights){
   let col=w?'248,155,68':'112,185,233';
   wash(x,y,r*5,col,p*.165);wash(x,y,r,col,p*.83,true);
 }
 for(let [x,y,r,a,k] of [[520,575,76,.57,0],[1670,301,64,.77,1],[1380,757,41,.84,0],[650,968,36,.58,0],[1697,801,54,.3,1],[740,452,25,.45,0],[856,501,28,.61,0],[875,456,9,.86,0],[1560,906,17,.69,0],[1245,329,25,.87,0]]){
   let col=k?'113,199,254':'255,176,81';wash(x,y,r*4,col,a*.34);wash(x,y,r,col,a*.92,true);
 }
 g.globalCompositeOperation='source-over';
 return c;
}
function violinist(){
 let portrait=document.createElement('canvas');portrait.width=portrait.height=640;
 let g=portrait.getContext('2d'),skin='#34202a',ink='#161722';
 function path(d,c,s,w=2){
   let p=new Path2D(d);
   if(c){g.fillStyle=c;g.fill(p)}
   if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(p)}
 }
 function arc(x,y,r,c){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()}
 function line(a,b,c,w){g.beginPath();g.lineCap='round';g.moveTo(...a);g.lineTo(...b);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 function gradient(x,y,r,p,q){let a=g.createRadialGradient(x,y,1,x,y,r);a.addColorStop(0,p);a.addColorStop(1,q);return a;}
 let sky=gradient(382,277,385,'#ffefd1','#70402a');sky.addColorStop(.40,'#e6a766');sky.addColorStop(.82,'#573039');
 g.fillStyle=sky;g.fillRect(0,0,640,640);
 for(let j=0;j<18;j++){
   let x=j*47-4;g.fillStyle=j%3?'rgba(22,28,42,.15)':'rgba(6,11,24,.32)';g.fillRect(x,0,10+j%4*3,640);
   g.fillStyle='rgba(254,219,154,.31)';g.fillRect(x+15,0,2,640);
 }
 for(let j=0;j<4;j++){
   let y=105+j*127;
   path('M0 '+y+' Q335 '+(y+127)+' 640 '+(y-6),null,'rgba(60,32,33,.35)',7);
 }
 let rng=rand(2017);
 for(let j=0;j<145;j++){let x=rng()*640,y=rng()*610;arc(x,y,2+9*rng(),'rgba(255,236,165,'+(rng()*.53)+')');}
 g.fillStyle=gradient(414,299,241,'#fff4c8c2','#fda65500');g.fillRect(0,0,640,640);
 let backdrop=g.getImageData(0,0,640,640);
 return (time)=>{
   g.putImageData(backdrop,0,0);
   time*=1-ss(65,74.9,time);
   g.save();g.translate(6*sin(.84*time),4*cos(1.53*time));
   // Upper arm goes behind the instrument; the left hand curls around the neck.
   path('M228 416 Q275 412 331 471 Q381 452 453 352 L468 359 Q421 485 378 515 Q365 522 350 516 Q290 491 226 462Z',ink,'#db9056',3);
   path('M445 370 Q443 330 427 325 L420 305 Q432 302 442 319 L451 300 Q452 286 458 286 Q465 287 463 302 L463 315 Q465 307 469 294 Q474 282 480 293 L476 317 L486 302 Q493 294 495 305 L481 336 L465 368Z',skin,'#f6c17b',1.8);
   path('M165 655 Q186 587 154 537 C122 477 126 422 191 399 Q247 393 234 309 L280 316 Q264 350 293 379 Q310 412 297 452 Q354 501 299 541 L315 658Z',ink,'#e69959',3);
   path('M163 440 Q231 483 267 397 Q275 454 243 477 Q201 488 163 440','#303445');
   path('M148 411 Q183 423 203 451 Q214 479 245 488',null,'#7397a3',2);
   // Hair knot and the right-facing profile.
   path('M203 275 C144 284 131 242 148 221 Q157 211 177 208 Q165 173 194 151 C231 121 304 128 319 196 Q323 219 330 227 Q334 235 325 240 Q333 252 344 263 Q350 272 332 275 L332 283 Q330 289 326 288 L330 293 L325 302 Q331 323 311 324 L276 321 L259 366 L217 349 Q239 321 203 275Z',skin,'#ffd695',3);
   path('M172 206 Q139 243 169 265 Q193 285 203 274 Q224 290 231 314 Q244 306 242 271 Q251 296 262 289 Q258 257 278 235 Q299 216 308 185 Q330 191 323 212 Q327 158 279 139 Q233 120 201 145 Q162 162 172 206Z',ink);
   path('M162 250 Q146 212 182 218 M184 208 Q185 137 255 140 M191 211 Q243 200 269 161 M215 278 Q215 251 250 222',null,'#855345',2);
   path('M222 294 Q185 322 191 358 M214 299 Q201 310 197 302 M266 227 Q274 273 251 298',null,ink,3);
   path('M328 242 Q310 247 304 242 M313 248 L326 247 M281 275 L286 261',null,'#110f18',3);
   arc(272,267,6,'#ffc37e');arc(272,267,3,'#ffe6c9');line([272,273],[267,292],'#edb775',1.6);arc(266,296,4,'#ffdf9d');
   // Carved violin, scroll, pegs and fingerboard.
   path('M222 364 C203 357 202 329 233 317 Q257 306 274 324 Q303 342 318 327 Q348 301 383 309 Q419 318 407 353 Q399 376 367 377 Q330 365 325 376 C303 412 237 399 222 364Z','#562615','#ffc876',4);
   path('M225 358 Q277 394 309 370 Q340 348 373 364 L397 354 M372 309 L405 329',null,'#e18338',4);
   path('M340 324 L543 289 L543 302 L343 349Z',ink);
   path('M532 295 Q532 272 561 270 C586 268 590 299 560 303 L534 305Z','#452617','#f9aa5d',2);
   arc(562,286,8,'#e09148');arc(562,286,5,ink);
   for(let i=0;i<3;i++)line([502+i*14,285-i],[503+i*14,306-i*3],ink,4);
   line([246,339],[534,292],'#ffe3a3',1.7);
   // She raises the bow from the elbow; on the cadence the hair touches the string.
   let lift=ss(4.5,8.87,time)*1.05+.034*sin(time*2.4),ang=-.55+.29*lift,dx=sin(ang),dy=cos(ang),cx=339,cy=279+45*lift,cr=168+14*sin(time*2);
   let hand=[cx+dx*cr,cy+dy*cr];
   path('M195 442 Q167 477 119 523 Q109 532 119 546 Q123 554 146 548 L'+hand[0]+' '+(hand[1]+7)+' L'+(hand[0]-11)+' '+(hand[1]-9)+' L165 502 Q207 484 214 454Z',skin,'#e1a364',3);
   g.save();g.translate(cx,cy);g.rotate(-ang);
   line([0,cr+36],[0,cr-403],ink,7);
   line([9,cr+23],[9,cr-402],'#ffe7ad',3);line([9,cr-399],[0,cr-405],ink,6);
   line([2,cr+23],[2,cr-6],ink,15);line([2,cr+26],[2,cr+31],'#f0b774',6);
   g.restore();arc(...hand,14,skin);
   for(let j=0;j<4;j++)line([hand[0]-8+j*5,hand[1]-4+j*3],[hand[0]+8+j*3,hand[1]-14+j*4],'#875039',4);
   g.restore();return portrait;
 };
}

