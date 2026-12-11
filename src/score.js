// Madrigal in D: one cantus and four obbligati, sounding pitches throughout.
// Each row is a 4/4 bar: top line (pitch, duration, optional accent); bass, tenor, alto, soprano, passing tone, dynamic.
const book=[
 ['62:1.5 69:.5 68:.5 69:.5 65:1',38,50,57,65,64,.63],
 ['64:1 62:1.5 60:.5 57:1',36,52,55,64,62,.58],
 ['58:1.5 62:.5 65:1 69:.5 67:.5',34,50,53,62,60,.68],
 ['64:1.5 61:.5 57:1 -:1',33,49,55,64,62,.49],
 ['69:1.5 74:.5 73:.5 74:.5 77:1',38,50,57,65,64,.704],
 ['76:.75 74:.25 72:1.5 69:.5 65:1',41,48,57,65,67,.63],
 ['67:.75 69:.25 70:.5 69:.5 67:.5 65:.5 62:1',31,50,58,67,65,.67],
 ['64:1.5 69:.5 67:1 64:.5 -:.5',33,49,55,64,62,.53],
 ['65:1 69:1 74:.5 72:.5 69:1',38,50,57,65,64,.69],
 ['70:1.5 69:.5 65:.5 62:.5 65:1',34,50,53,62,60,.66],
 ['64:1 67:1.5 65:.5 64:.5 62:.5',36,48,55,64,60,.56],
 ['65:1.5 72:.5 71:.5 72:.5 69:1',41,48,57,65,67,.735],
 ['67:1 65:.5 64:.5 62:1.5 60:.5',40,48,55,64,62,.65],
 ['62:2 69:1.5 -:.5',38,45,53,62,60,.57],
 ['69:.5 74:1 77:.5 76:.5 74:.5 72:.5 69:.5',34,50,57,65,62,.725],
 ['70:.5 69:.5 67:1 62:.5 65:.5 69:.5 70:.5',31,50,58,65,67,.753],
 ['72:1 67:.5 64:.5 67:.75 69:.25 72:.5 76:.5',36,48,55,64,62,.815],
 ['77:1.5 76:.5 72:1 69:1',41,48,57,65,67,.864],
 ['70:.5 74:.5 77:1 81:.5 79:.5 77:.5 76:.5',34,50,53,62,60,.90],
 ['74:1.5 69:.5 70:.5 69:.5 67:.5 65:.5',31,50,58,67,65,.81],
 ['64:.5 67:.5 69:1 73:.5 76:.5 79:1',33,49,55,64,61,.89],
 ['77:1.5 76:.5 74:.5 72:.5 69:1',38,50,57,65,64,.876],
 ['70:1 69:.5 65:.5 62:.5 65:.5 67:1',34,50,53,62,60,.69],
 ['67:1 72:1 76:.5 74:.5 72:.5 69:.5',36,48,55,64,62,.743],
 ['69:.5 72:.5 77:.5 79:.5 81:1.5 79:.5',41,48,57,65,67,.93],
 ['76:.75 74:.25 73:1 69:1 -:1',33,49,55,64,61,.535],
 ['62:1.5 69:.5 68:.5 69:.5 65:1',38,50,57,65,64,.605],
 ['64:1 62:.5 60:.5 57:1.5 55:.5',36,48,55,64,62,.479],
 ['58:1.5 62:.5 64:1 61:1',34,50,53,62,60,.465],
 ['62:2.25 -:1.75',38,50,57,66,64,.464]
];
function ink(){
 let events=[];
 for(let bar=0;bar<book.length;bar++){
   let [s,b,t,a,p,r,d]=book[bar],u=0;
   for(let w of s.split(' ')){
     let [pitch,duration]=w.split(':'),k=+duration;
     if(pitch!='-')events.push({b:bar*4+u,k,n:+pitch,d:d*(u===0?1.04:k<.51?.89:1),role:0});
     u+=k;
   }
   if(u!==4)throw Error('The melody in bar '+(bar+1)+' does not fill four beats.');
   function addNote(role,start,length,pitch,amp,pluck=false){
     events.push({b:bar*4+start,k:length,n:pitch,d:amp*d,role,pluck});
   }
   let lift=bar>=14&&bar<25,open=bar===0;
   if(bar===29){
     addNote(1,0,2.16,b,.62);addNote(2,0,2.28,t,.28);addNote(3,.06,1.91,a,.37);addNote(4,.13,1.82,p,.252);
     continue;
   }
   if(bar===28){
     addNote(1,0,1.97,b,.54);addNote(1,2,1.98,33,.59);
     addNote(2,0,1.8,50,.24);addNote(2,2,1.93,49,.28);
     addNote(3,.55,1.43,53,.3);addNote(3,2,1.94,55,.315);
     addNote(4,.75,1.13,65,.23);addNote(4,2,1.75,64,.23);continue;
   }
   if(lift){
     addNote(1,0,1.78,b,.74,true);addNote(1,2,1.32,b+7,.47,true);addNote(1,3.5,.46,b+12,.38,true);
     for(let j=0;j<4;j++)addNote(2,.5+j,.43,[t,a,t,a][j],.434-.036*(j%2),true);
     addNote(3,0,1.97,a,.339);addNote(3,2,1.83,p,.293);
     addNote(4,.52,1.47,p+12,.215);addNote(4,2,.976,r+12,.166);addNote(4,3,.9,p+12,.161);
   }else{
     let dim=bar===3||bar===7||bar===25;
     addNote(1,0,dim?2.81:3.75,b,open?.41:.55);
     addNote(2,open?1:0,open?2.82:3.52,t,.30);
     addNote(3,open?1.5:.50,open?1.45:dim?1.8:2.45,a,.292);
     if(!dim)addNote(3,3,.73,t+7,.246,true);
     if(!open){
       addNote(4,bar%2?.04:.94,bar%2?1.91:1.03,p,.232);
       addNote(4,2,dim?.75:.97,r,.174);
       if(!dim)addNote(4,3,.87,p,.19);
     }
   }
 }
 return events.sort((a,b)=>a.b-b.b||a.role-b.role);
}
const original=ink();
function arrange(route){
 let notes=[],idx=0;
 for(let e of original){
   while(route[idx+1]&&route[idx+1][0]<=e.b)idx++;
   let lead=route[idx][1],ch=lead;
   if(e.role)ch=[4,3,0,2,1].filter(x=>x!==lead)[e.role-1];
   let n=e.n;
   if(!e.role)n+=[0,0,0,-12,-24][ch];
   const limits=[50,55,55,48,36];
   while(n<limits[ch])n+=12;
   if(ch===4&&n>60)n-=12;
   let k=min(e.k,(route[idx+1]?.[0]??120)-e.b);
   let isPizz=!!e.pluck&&ch!==0;
   let off=e.role?.0025*e.role+.006*cos(e.b*3.24+ch*1.75):0;
   let start=(e.b+off)*second+.023;
   notes.push({...e,k,n,ch,start,nominal:e.k*second,length:k*second,pluck:isPizz});
 }
 // For a live transfer inside a sustained note, rearticulate its remaining part in the incoming voice.
 for(let [b,ch] of route.slice(1)){
   for(let e of original){
     if(e.b<b&&e.b+e.k>b){
       let role=e.role,player=role?[4,3,0,2,1].filter(x=>x!==ch)[role-1]:ch;
       let n=e.n+(role?0:[0,0,0,-12,-24][player]);
       while(n<[50,55,55,48,36][player])n+=12;
       let k=e.b+e.k-b;
       notes.push({...e,n,b,ch:player,k,start:b*second+.023,length:k*second,pluck:e.pluck&&player!==0});
     }
   }
 }
 notes.sort((a,b)=>a.start-b.start);
 let prev=[null,null,null,null,null];
 for(let [i,n] of notes.entries()){
   n.seed=((n.b*4069+n.ch*5557+n.n*67+n.role*115)|0)>>>0;
   let l=prev[n.ch];n.legato=!!(l&&!n.pluck&&!l.pluck&&abs(l.start+l.length-n.start)<.044&&l.n!==n.n);
   n.prior=n.legato?l.n:n.n;
   if(n.legato)l.into=true;
   prev[n.ch]=n;
 }
 return notes;
}
const gesture=arrange(HOME).filter(n=>n.role===0);
function performanceAt(t,route){

 let j=0;while(gesture[j+1]&&gesture[j+1].start<t)j++;
 let e=gesture[j],since=max(0,t-e.start),u=clamp(since/e.length);
 let dyn=e.d*(.48+.52*sin(PI*u))*(1-ss(.06,.39,since-e.length));
 let to=i=>1.45*sin(i*1.946);
 return {vol:dyn,bow:mix(to(j),to(j+1),.56*u+.44*sstep(u)),wind:.007*(1+sin(1.84*t))+.061*dyn*exp(-since*8.)};
}
