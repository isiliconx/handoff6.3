'use strict';
const PI=Math.PI,TAU=2*PI,{sin,cos,abs,max,min,sqrt,pow,exp}=Math, mix=(a,b,x)=>a+(b-a)*x, clamp=(x,a=0,b=1)=>max(a,min(b,x)),sstep=x=>(x=clamp(x),x*x*(3-2*x)),ss=(a,b,x)=>sstep((x-a)/(b-a)),rand=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,q)=>a.map(v=>v*q),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],len=a=>sqrt(dot(a,a)),unit=a=>mul(a,1/(len(a)||1)),lerp=(a,b,k)=>a.map((x,i)=>mix(x,b[i],k)),vec=(a=0,b=0,c=0)=>[a,b,c];
const zrot=([x,y,z],a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
const xrot=([x,y,z],a)=>[x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];
const yrot=([x,y,z],a)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)];
const matrix=(fn)=>new Float32Array([...fn([1,0,0]),0,...fn([0,1,0]),0,...fn([0,0,1]),0,0,0,0,1]);
const basis=(a,b,c)=>new Float32Array([...a,...b,...c]);
const zero=[0,0,0];
const NAMES=['Clarinet','Violin I','Violin II','Viola','Cello'], HOME=[[0,0],[16,1],[32,3],[44,4],[56,2],[68,1],[76,0],[84,4],[92,3],[98,1],[104,0]], second=.625;
function cue(t,route){
 let beat=t/second,i=0;
 while(i+1<route.length && beat>=route[i+1][0])i++;
 return i;
}
function choose(route,seconds,seat){
 let beat=seconds/second;
 let start=Math.ceil((beat+2.8)/2)*2;
 if(start>116) return null;
 let plan=route.filter(([u])=>u<beat+2.65).map(([u,s,end],i)=>[u,s,end??(route[i+1]?.[0]??120)]);
 if(start-plan.at(-1)[0]<6)start=plan.at(-1)[0]+6;
 if(start>116)return null;
 let rest=HOME.filter(([u])=>u>=start+5);
 if(plan.length===0)plan.push(HOME[0]);
 if(plan.at(-1)[1]!==seat)plan.push([start,seat]);
 for(let c of rest)if(c[1]!==plan.at(-1)[1])plan.push(c);
 return {plan,start};
}
function place(i,t){
 const [X,Y,Z,theta,size,tilt,pan]=[
 [0,0,.36,-.51,1,.015,0],[-4.32,3.25,-.52,-.47,1,-.093,.12],[4.62,3.95,-.6,.345,.986,.14,-.18],[-3.23,-3.47,-.49,.325,1.116,.12,.115],[5.53,-3.68,-1.08,-.955,1.485,-.17,-.079]
 ][i];
 let sway=TAU*t/75;
 let P=[X+.054*sin(sway*3+i),Y+.072*cos(sway*2+i),Z+.072*sin(sway*4+i)],roll=theta+.032*sin(sway*4+i);
 let rot=v=>zrot(yrot(xrot(mul(v,size),tilt+.026*sin(sway*2+2*i)),pan+.03*cos(sway*5+i)),roll);
 return {rot,point:v=>add(P,rot(v)),P,M:matrix(rot),roll,size};
}
function camera(t,route,quiet=false){
 // Each cue describes the optical centre, a ray to the eye and a distance in instrument units.
 function frame(index){
   let [b,id,end]=route[index],dur=((end??(route[index+1]?.[0]??120))-b)*second,
   u=clamp((t-b*second)/dur),d=sstep(u),a=place(id,t);
   let aim,ray,dist,bank=0,iris=0;
   if(id===0){
     let home=[-.025,.016,.254];
     let next=route[index+1];
     let tau=t-b*second,togo=(next?next[0]-b:dur/second)*second-tau;
     if(!index){
       let drift=ss(0,7.8,t);
       aim=lerp(home,[.002,0,.256],drift);
       dist=mix(.895,.588,drift);
       ray=lerp([-.41,-.205,1],[.16,.12,1],drift);
     }else if(!next||end===120){
       let m=ss(0,dur-.72,tau);
       aim=lerp([1.32,.025,.14],home,m);
       dist=mix(3.73,.895,m);ray=lerp([.65,-.72,.91],[-.41,-.205,1],m);
     }else{
       let m=ss(0,dur*.74,tau);
       aim=lerp([-.68,.005,.16],home,m);
       dist=mix(2.75,.79,m);ray=lerp([-.85,.55,1],[.12,.1,1],m);
     }
     if(next && !quiet){
       let p=ss(1.58,.04,togo);iris=ss(1.16,.08,togo);
       aim=lerp(aim,[0,0,.258],p);ray=lerp(ray,[0,0,1],p);
       dist=mix(dist,.091,p*p);
     }
   }else{
     // Body-length parabolas with different stations at the start and finish of each bow.
     let n=index%3;
     if(id===1 && index===1){
       let glide=ss(0,1,u);
       aim=lerp([-.13,-.023,.535],[.29,.046,.28],glide);
       ray=lerp([-.65,-1,.265],[.52,-.49,1],glide);
       dist=mix(.67,4.15,pow(glide,1.36));
       bank=.15-.27*glide;
     }else if(id===4){
       aim=lerp([.67,-.13,.24],[-.28,.09,.41],d);
       ray=lerp([.37,-.54,1],[-.62,.3,.84],d);
       dist=mix(4.5,1.19,d);bank=mix(-.19,.22,d);
     }else if(id===3){
       aim=lerp([.16,-.34,.217],[.38,.15,.355],d);
       dist=mix(1.54,3.59,d);ray=lerp([.14,.09,1],[.95,-.48,.65],d);bank=.12-.4*d;
     }else if(id===2){
       aim=lerp([-.78,0,.33],[.12,.12,.33],d);
       ray=lerp([-1.2,.35,1],[.5,.68,1],d);
       dist=mix(4.13,1.57,d);bank=.18;
     }else{
       let reach=ss(.08,.58,u)-ss(.59,1,u);
       aim=lerp([-.06,.12,.41],[.07,.11,.38],d);ray=lerp([.8,.18,.77],[-.41,-.65,.9],d);
       dist=2.46+reach*(n===2?1.42:2.48); bank=-.14+.3*d;
     }
   }
   if(quiet){aim=id===0?[.17,0,.24]:[.03,0,.17];dist=id===0?3.35:4.74;ray=[-.22,-.18,1];bank=0;iris=0;}
   return {F:a.point(aim),eye:a.point(add(aim,mul(unit(ray),dist))),bank,id,iris};
 }
 let j=cue(t,route),f=frame(j);
 if(!quiet){
   for(let k=max(1,j);k<=min(route.length-1,j+1);k++){
     let delta=t-route[k][0]*second,span=min(route[k][0]===104?1.78:1.29,(route[k][0]-route[k-1][0])*second*.40,((route[k][2]??route[k+1]?.[0]??120)-route[k][0])*second*.39);
     if(route[k-1][1]===0||abs(delta)>=span) continue;
     let l=frame(k-1),r=frame(k),x=ss(-span,span,delta),v=4*x*(1-x),dir=unit(sub(r.F,l.F));
     let arc=[-dir[1]*.65,dir[0]*.65,0];
     let lift=route[k][0]===104?15.2:min(8.63,len(sub(l.F,r.F))*.92);
     f={F:add(lerp(l.F,r.F,x),mul(arc,v*.32)),eye:add(lerp(l.eye,r.eye,x),mul(add(arc,[0,0,lift]),v)),bank:mix(l.bank,r.bank,x)+v*.115*dir[0],iris:0,id:f.id,pass:{x,left:l.F,right:r.F,arc}};
   }
 }
 f.index=j;
 if(f.iris>0 && route[j+1])f.inner=frame(j+1);
 return f;
}

