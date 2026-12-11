// The same bounded-memory synthesizer runs in the browser and in the offline print.
const SR=48000, QUARTER=30000, tables=new Map();
function timbre(id,n,pizz){
 let code=(n*10+id)*2+(pizz?1:0);if(tables.has(code))return tables.get(code);
 let base=440*2**((n-69)/12),lo=new Float32Array(2049),hi=new Float32Array(2049),rng=rand(903+n*1024+id*837);
 let modes=[[590,1110,1640,2631],[273,493,774,2706],[293,555,898,2335],[227,465,688,1946],[166,302,513,1320]][id];
 let norm=0;
 for(let k=1;k<=min(54,Math.floor(12100/base));k++){
   let fq=k*base;
   let band=(f,q)=>exp(-((Math.log(fq/f)/q)**2));
   let hollow=band(modes[0],.145),body=band(modes[1],.13),bridge=band(modes[3],.242),throat=band(modes[2],.184);
   let signal,bright;
   if(id===0){
     let odd=k%2?1:(.074+.175*ss(53,72,n));
     signal=odd*(1+.51*body+.36*throat+.23*bridge)*pow(k,-1.28);
     if(k===3)signal*=1.64;
     if(k===5)signal*=1.28;
     bright=signal*(1+.9*ss(1,5,k))*(k===1?.87:1);
   }else{
     let res=.68+.33*hollow+.86*body+.38*throat+.93*bridge;
     let bridgePos=[0,.112,.139,.127,.165][id];
     let capture=.38+.84*abs(sin(PI*bridgePos*k));
     let cutoff=[0,4450,3830,3270,2760][id];
     signal=res*capture*exp(-fq/cutoff)*pow(k,-1.19)*(.81+.36*rng());
     if(k===1)signal*=1.32;
     if(pizz)signal*=.7+.51*cos(.6*k)**2;
     bright=signal*(.81+1.38*ss(1,6,k));
     signal*=1-.5*ss(1,8,k);
   }
   norm+=signal*signal;
   let ph=(rng()-.5)*PI*1.2+PI*k*.08;
   for(let j=0;j<2048;j++){
     let y=sin(k*j*TAU/2048+ph);
     lo[j]+=signal*y;hi[j]+=bright*y;
   }
 }
 let gain=.925/sqrt(norm);
 for(let j=0;j<2048;j++){lo[j]*=gain;hi[j]*=gain}
 hi[2048]=hi[0];lo[2048]=lo[0];
 let table={lo,hi,base};tables.set(code,table);
 return table;
}
function bowStroke(e){
 let {ch,n,length,d,pluck}=e,wind=ch===0,front=!e.role;
 let {lo,hi,base}=timbre(ch,n,pluck),rng=rand(e.seed);
 let limit=length;length=e.nominal||length;
 let attack=pluck?.0028:min(length*.30,e.legato?.021:wind?.046:(front?.064:.103)+rng()*.012);
 let fullRelease=.139+.039*rng();
 let release=pluck?.18:e.into?.042:fullRelease;
 let sustain=pluck?min(.81,length*.88):length-(e.into?.008:min(.083,length*.20));
 let end=min(sustain+release,limit+.038);
 let sample=new Float32Array(Math.ceil(end*SR));
 let phase=2048*rng(),rate=[4.35,5.86,6.16,5.28,4.93][ch]+.47*(rng()-.5),vp=TAU*rng();
 let vibrato=[.00118,.00667,.00645,.00548,.00504][ch]*(front?1:.64);
 let gesture=clamp((e.prior-e.n)*.0043,-.026,.026);
 let step=base*2048/SR*(1+(rng()-.5)*.00128);
 let gain=(wind?.252:ch===4?.282:.236)*d*(pluck?1.76:1);
 if(ch===4&&n<=45)gain*=1.132;
 let noise1=0,noise2=0,slow=0,jitter=0,delta=step,breath=0,dynamic=0;
 let q=.23+.41*rng(),port=wind?-.0036:-.0051;
 for(let j=0;j<sample.length;j++){
    let t=j/SR,x=j/length;
    let w=rng()-.5;
    noise1+=.35*(w-noise1);noise2+=.106*(noise1-noise2);slow+=.0036*(w-slow);
    jitter+=.0007*(w-jitter);
    if((j&15)===0){
      let flux=sin(t*TAU*rate+vp+.15*sin(t*12.31+vp))*ss(.026,min(.30,length*.64),t);
      let trans=(gesture+port)*exp(-t*(e.legato?80:43));
      let bend=pluck?.0022*exp(-t*25):vibrato*flux+trans;
      delta=step*(1+bend+jitter*.17+slow*(wind?.012:.036));
      let contact=exp(-t*(pluck?15:28));
      let lean=clamp(.14+.71*sin(PI*clamp(x*.91)+q*.15)+.15*flux);
      dynamic=pluck?.71*exp(-t*14):clamp(.052+d*.48*lean+.13*flux+contact*.303+slow*1.12);
      let start=ss(0,attack,t),stop=(1-ss(sustain,sustain+release,t))*(1-ss(end-.047,end,t));
      let amplitude=(.78+.22*lean+.044*flux+.715*slow)*start*stop;
      breath=gain*amplitude*(pluck?exp(-t*(ch===4?4.85:7.85)):1);
    }
    let b=phase|0,r=phase-b;
    let soft=lo[b]+(lo[b+1]-lo[b])*r,hard=hi[b]+(hi[b+1]-hi[b])*r;
    let wave=soft+(hard-soft)*dynamic;
    let hiss=(noise1-noise2)*((wind?.13:.093)+.25*max(0,1-t/.087));
    let click=t<.05?sin(t*TAU*(wind?1980:770))*exp(-t*113)*.039:0;
    sample[j]=(wave+hiss+click)*breath;
    phase+=delta;if(phase>=2048)phase-=2048;
 }
 return sample;
}
function hall(){
 // Eight unequal delays in a damped, energy-preserving Householder feedback loop.
 const delays=[1423,1657,1879,2053,2207,2503,2689,2903].map(n=>new Float32Array(n));
 let idx=new Int32Array(8),state=new Float32Array(8),decay=delays.map(a=>pow(.001,a.length/SR/2.12));
 let early=new Float32Array(4096),i=0,prevL=0,prevR=0;
 return (l,r,start)=>{
   for(let j=0;j<l.length;j++){
     let mono=.5*(l[j]+r[j]);
     early[i]=mono;
     let earlyL=early[(i-887)&4095]*.169+early[(i-1472)&4095]*.107-early[(i-2101)&4095]*.062;
     let earlyR=early[(i-1111)&4095]*.146+early[(i-1283)&4095]*.129-early[(i-2731)&4095]*.059;
     i=(i+1)&4095;
     let sum=0;
     for(let k=0;k<8;k++){
       state[k]+=.55*(delays[k][idx[k]]-state[k]);sum+=state[k];
     }
     for(let k=0;k<8;k++){
       let d=delays[k],p=idx[k];d[p]=mono*(k%2?.41:-.43)+(sum*.25-state[k])*decay[k];idx[k]=p+1===d.length?0:p+1;
     }
     let a=(state[0]+state[2]-state[5]-state[7])*.21;
     let b=(state[1]+state[3]-state[4]-state[6])*.21;
     let fade=1-ss(74.31,74.99,(j+start)/SR);
     let outL=.96*l[j]+earlyL+a,outR=.96*r[j]+earlyR+b;
     prevL+=.857*(outL-prevL);prevR+=.857*(outR-prevR);
     l[j]=fade*.947*Math.tanh(1.57*prevL);
     r[j]=fade*.947*Math.tanh(1.57*prevR);
   }
 };
}
function ensemble(){
 let space=hall(),prior=null,notes=[],cache=new Map();
 return (beat,route)=>{
   if(prior!==route){notes=arrange(route);prior=route;}
   let pos=beat*QUARTER,l=new Float32Array(QUARTER),r=new Float32Array(QUARTER);
   let alive=new Map();
   for(let e of notes){
     let first=Math.round(e.start*SR),skip=pos-first;
     if(first>=pos+QUARTER)break;
     if(skip>(e.length+.36)*SR)continue;
     let key=[e.seed,e.b,e.ch,e.n,e.length,e.legato,e.prior,e.into].join('_');
     let note=cache.get(key)||bowStroke(e);
     if(skip>=note.length)continue;
     alive.set(key,note);
     let pan=[-.042,-.65,.523,-.315,.329][e.ch];
     let a=cos((pan+1)*PI*.25),b=sin((pan+1)*PI*.25);
     let begin=max(0,-skip),finish=min(QUARTER,note.length-skip);
     for(let j=begin;j<finish;j++){
       let v=note[skip+j];l[j]+=v*a;r[j]+=v*b;
     }
   }
   cache=alive;space(l,r,pos);
   return [l,r];
 };
}
