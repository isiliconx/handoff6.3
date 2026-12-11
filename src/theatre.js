// On a machine without accelerated WebGL, project our own rendered plates instead.
// Keep the camera, scoring, physical scale, bow strokes and five-way routing live.
const plateURLs=/*PLATES*/[];
async function shadowTheatre(canvas){
 const g=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),palace=atelierLight(),figure=violinist();
 const plates=await Promise.all(plateURLs.map(async src=>{let i=new Image();i.src=src;await i.decode();return i}));
 let W=0,H=0,shade,breath=rand(605),air=Array.from({length:80},()=>[breath(),breath(),breath(),breath()]);
 function resize(w,h){
   if(w===W&&h===H)return;
   W=canvas.width=w;H=canvas.height=h;
   shade=g.createRadialGradient(W*.49,H*.46,H*.21,W*.5,H*.5,H*1.14);
   shade.addColorStop(0,'rgba(0,0,0,0)');shade.addColorStop(.71,'rgba(5,4,8,.16)');shade.addColorStop(1,'rgba(2,2,7,.55)');
 }
 function draw(t,route=HOME,q=0,quiet=false){
   const cam=camera(t,route,quiet),pulse=performanceAt(t,route);
   function view(c){
     if(c.inner&&c.iris>.993&&len(sub(c.eye,c.F))<.117){view(c.inner);return}
     g.save();g.resetTransform();
     let power=g.globalAlpha,focus=len(sub(c.eye,c.F)),scale=H*1.295/focus;
     let ray=unit(sub(c.F,c.eye));
     let fwd=unit([ray[0]*.66,ray[1]*.66,ray[2]-.21]);
     let east=unit(cross(fwd,[sin(c.bank),cos(c.bank),0])),north=unit(cross(east,fwd));
     let dx=clamp(ray[0]*.18+c.F[0]*.017,-.21,.21),dy=clamp(-ray[1]*.18-c.F[1]*.017,-.21,.21);
     g.fillStyle='#070912';g.fillRect(0,0,W,H);
     g.globalAlpha=power*.655;
     g.drawImage(palace,palace.width*(.245+dx),palace.height*(.245+dy),palace.width*.51,palace.height*.51,0,0,W,H);
     g.globalAlpha=power;
     let pixel=v=>[dot(v,east)*scale,-dot(v,north)*scale];
     let screen=v=>add([W*.5,H*.5],pixel(sub(v,c.F)));
     for(let id of [4,2,1,3,0]){
       if(id!==c.id&&focus<2.1)continue;
       let seat=place(id,t),X=pixel(seat.rot([1,0,0])),Y=pixel(seat.rot([0,-1,0])),P=screen(seat.point([0,0,.20]));
       if(len(sub(P,[W*.5,H*.5]))>W*.61+scale*seat.size*4.39)continue;
       g.save();g.setTransform(...X,...Y,...P);
       let span=7.81,cx=id?-.8:0;
       let base=plates[id],macro=plates[id+5],hi=id?3.46:2.12;
       if((focus>1.14||id!==c.id)||id!==0)g.drawImage(base,cx-span*.5,-span*.28125,span,span*.5625);
       if(scale*seat.size*hi>W*.62){
         g.drawImage(macro,-hi*.5,-hi*.28125,hi,hi*.5625);
       }
       if(!id){
         g.save();g.beginPath();g.arc(0,0,.097,0,TAU);g.clip();
         g.rotate(-.515);
         g.drawImage(figure(t),-.098,-.098,.196,.196);
         let glint=g.createRadialGradient(-.013,-.005,.058,0,0,.097);
         glint.addColorStop(0,'rgba(251,175,87,0)');glint.addColorStop(.82,'rgba(22,17,30,.52)');glint.addColorStop(1,'rgba(243,223,204,.61)');
         g.fillStyle=glint;g.fillRect(-.1,-.1,.2,.2);
         g.fillStyle='rgba(255,246,220,.17)';g.fillRect(-.095,-.058,.19,.006);
         g.restore();
         if(c.inner){
           g.save();g.beginPath();g.arc(0,0,.103,0,TAU);g.clip();g.globalAlpha=power*ss(.11,.86,c.iris);view(c.inner);g.restore();
         }
       }else{
         g.save();
         let shift=.66*pulse.bow+.65*sin(t*2.55+1.22*id),dx=-.129+.019*cos(t*2.1+id);
         g.translate(dx,-shift);
         g.rotate(.027*sin(1.6*t+id));
         g.fillStyle='rgba(25,8,6,.23)';g.fillRect(-.109,-3.56,.112,6.61);
         g.fillStyle='#edc780';g.fillRect(-.036,-3.571,.083,6.6);
         for(let i=0;i<12;i++){
           g.fillStyle=i%2?'rgba(255,238,186,.68)':'rgba(116,66,22,.38)';
           g.fillRect(-.036+i*.0068,-3.56,.0024,6.56);
         }
         let wood=g.createLinearGradient(-.098,0,-.021,0);
         for(let [u,col] of [[0,'#321409'],[.24,'#7d321b'],[.55,'#bb6040'],[.72,'#ffbf8b'],[1,'#5b2718']])wood.addColorStop(u,col);
         g.fillStyle=wood;g.fillRect(-.098,-3.55,.077,7.03);
         g.fillStyle='#3e170e';g.fillRect(-.098,-3.6,.146,.063);
         g.fillStyle='#130f18';g.fillRect(-.122,2.97,.171,.549);
         g.fillStyle='#cfc2aa';g.fillRect(-.121,2.905,.172,.069);g.fillRect(-.122,3.532,.113,.071);
         g.beginPath();g.arc(-.041,3.19,.038,0,TAU);g.fill();
         for(let k=0;k<26;k++){g.fillStyle=k%2?'#dfd4bf':'#635046';g.fillRect(-.10,2.41+k*.012,.08,.009)}
         g.restore();
         if(id===c.id){
           g.fillStyle='#ffe1ac';
           for(let j=0;j<43;j++){
             let age=(t*.87+j*.173)%1;
             g.globalAlpha=power*(1-age)*.75;
             g.beginPath();g.arc(-.112+age*.117*cos(j*12.13),.025+age*.20*sin(j*1.98),.0018*(1+.67*sin(j*2.145)),0,TAU);g.fill();
           }
         }
       }
       g.restore();
     }
     for(let [x,y,k,h] of air){
       g.fillStyle='rgba(255,220,173,'+(.06+k*.29)+')';
       g.beginPath();g.arc(W*(x+.023*sin(h*36+t*.54)),H*((y+t*.013)%1),.57+k*k*1.26,0,TAU);g.fill();
     }
     if(c.pass){
       const {x,left,right,arc}=c.pass;
       let k=ss(0,.18,x)*(1-ss(.82,1,x));
       for(let j=0;j<54;j++){
         let a=j/54,u=max(0,x-a*a*.25),e=4*u*(1-u),v=add(lerp(left,right,u),mul(arc,e*.32));
         let [px,py]=screen(add(v,[.13*sin(u*21)*e,.17*cos(u*15)*e,.32*e]));
         px+=a*4.8*sin(j*21);py+=a*5.1*cos(j*23);
         g.globalAlpha=power*k*(1-a);
         if(!j){
           let glow=g.createRadialGradient(px,py,0,px,py,H*.066);
           glow.addColorStop(0,'#fff2bf');glow.addColorStop(.08,'#ffca63');glow.addColorStop(.37,'#e6782f88');glow.addColorStop(1,'#d9612300');
           g.fillStyle=glow;g.fillRect(px-H*.067,py-H*.067,H*.134,H*.134);
         }else{g.fillStyle='#ffe794';g.beginPath();g.arc(px,py,1.57-a,0,TAU);g.fill()}
       }
       g.globalAlpha=power;
     }
     g.fillStyle=shade;g.fillRect(0,0,W,H);
     g.restore();
   }
   view(cam);
 }
 return {draw,resize,gl:null,triangles:0};
}
