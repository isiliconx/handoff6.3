// Geometry is in decimetres on the string instruments. The clarinet has a second, jeweller's scale.
const BLACK=1,SILVER=2,GLASS=3,ONYX=4,HOLE=5,GOLD=6,EDGE=7,
       TABLE=8,RIB=9,MAPLE=10,PERN=11,HAIR=12,STRING=13,PEARL=14,BIND=15,WIRE=16,CORK=17,VARNISH=18;
function atelier(gl){
 let vv=[],ii=[],segments=[];
 function point(p,n,m,u,v,a){vv.push(...p,...n,m,u,v,a);}
 function surf(n,k,s,m,occlusion=1){
   let start=vv.length/10;
   let D=[];
   for(let b=0;b<=k;b++)for(let a=0;a<=n;a++)D.push(s(a/n,b/k));
   for(let b=0;b<=k;b++)for(let a=0;a<=n;a++){
     let i=b*(n+1)+a,idx=i+start;
     let t=sub(D[i+(a<n)],D[i-(a>0)]),r=sub(D[i+(b<k?n+1:0)],D[i-(b?n+1:0)]);
     let N=unit(cross(t,r)),u=a/n,v=b/k;
     if(len(N)<.01)N=[0,0,1];
     point(D[i],N,m,u,v,typeof occlusion==='function'?occlusion(u,v):occlusion);
     if(b*a)ii.push(idx-n-2,idx-n-1,idx,idx,idx-1,idx-n-2);
   }
 }
 function batch(role,offset=zero,sign=0){
   if(!ii.length)return;
   let vao=gl.createVertexArray();gl.bindVertexArray(vao);
   let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vv),gl.STATIC_DRAW);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ii),gl.STATIC_DRAW);
   [3,3,1,2,1].forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,40,[0,12,24,28,36][i])});
   segments.push({role,offset,sign,vao,count:ii.length});vv=[];ii=[];
 }
 function sweep(ax,profile,m,n=36,offset=zero,scale=[1,1,1],shade=1){
   let S=(p,t)=>{let [v,r]=p,a=TAU*t,xyz=[v,r*cos(a),r*sin(a)];
     if(ax===1)xyz=[xyz[1],v,xyz[2]];
     if(ax===2)xyz=[xyz[1],xyz[2],v];
     return xyz.map((c,j)=>offset[j]+c*scale[j]);};
   for(let b=0;b<profile.length-1;b++){
     let left=profile[b],right=profile[b+1];
     let start=vv.length/10;
     for(let a=0;a<=n;a++)for(let d=0;d<2;d++){
       let t=a/n,cp=profile[b+d],p=S(cp,t);
       let N=unit(cross(sub(S([cp[0],1],t+.0002),S([cp[0],1],t-.0002)),sub(S(right,t),S(left,t))));
       point(p,N,m,t,(b+d)/(profile.length-1),shade);
       if(a&&d){let h=vv.length/10-1;ii.push(h-3,h-1,h,h,h-2,h-3);}
     }
   }
 }
 function oval(p,r,m,n=16,shade=1){
   if(typeof r==='number')r=[r,r,r];
   surf(n,max(6,Math.floor(n*.5)),(u,v)=>{
     let a=TAU*u,b=PI*(v-.5)*.99999;return add(p,[r[0]*cos(a)*cos(b),r[1]*sin(a)*cos(b),r[2]*sin(b)]);
   },m,shade);
 }
 function tube(a,b,r,m,n=10,r1=r,shade=1){
   let dir=unit(sub(b,a)),h=unit(cross(dir,abs(dir[2])>.75?[0,1,0]:[0,0,1])),w=cross(dir,h);
   surf(n,1,(u,v)=>add(lerp(a,b,v),add(mul(h,cos(u*TAU)*mix(r,r1,v)),mul(w,sin(u*TAU)*mix(r,r1,v)))),m,shade);
 }
 function path(pts,r,m,n=8,shade=1){
   let f=pts.map((p,i)=>unit(sub(pts[min(pts.length-1,i+1)],pts[max(0,i-1)])));
   let h=unit(cross(f[0],abs(f[0][2])>.8?[0,1,0]:[0,0,1])),axes=f.map(v=>{
     h=unit(sub(h,mul(v,dot(h,v))));return [h,cross(v,h)];
   });
   surf(n,pts.length-1,(u,v)=>{
     let j=Math.round(v*(pts.length-1)),[e,b]=axes[j],q=typeof r==='number'?r:r(v);
     return add(pts[j],add(mul(e,cos(u*TAU)*q),mul(b,sin(u*TAU)*q)));
   },m,shade);
 }
 function samples(count,fn){return Array.from({length:count+1},(_,i)=>fn(i/count));}
 function hoop(p,r,wire,m,ax=2,n=32,shade=1){
   surf(n,8,(u,v)=>{
    let b=r+wire*cos(v*TAU),x=b*cos(u*TAU),y=b*sin(u*TAU),z=wire*sin(v*TAU);return add(p,ax===2?[x,y,z]:ax===0?[z,x,y]:[x,z,y]);},m,shade);
 }
 function box(p,r,m,shade=1){
   for(let h=0;h<3;h++)for(let s of [-1,1])surf(1,1,(u,v)=>{
     let q=p.slice();q[h]+=s*r[h];q[(h+1)%3]+=(u*2-1)*r[(h+1)%3];q[(h+2)%3]+=(v*2-1)*r[(h+2)%3];return q;
   },m,shade);
 }
 // Cut the channels of the blackwood body, then fit the posts, rod screws and key cups.
 sweep(0,[[-3.32,.018],[-3.22,.061],[-3,.103],[-2.91,.113],[-2.78,.112],[-2.76,.125],[-2.61,.128],[-2.55,.139],[-2.46,.149],[-2.35,.154],[-2.09,.151],[-2.02,.146],[-1.86,.145],[1.88,.149],[2.16,.166],[2.36,.191],[2.51,.238],[2.64,.3],[2.69,.336],[2.73,.341],[2.748,.318],[2.68,.282],[2.51,.192],[2.27,.137],[2,.095]],BLACK,64);
 for(let [x,w,r] of [[-2.85,.18,.113],[-2.57,.08,.14],[-2.02,.06,.15],[-1.97,.014,.151],[.65,.069,.15],[.71,.012,.151],[1.92,.07,.154],[2.724,.031,.338]]){
   sweep(0,[[x-w/2-.004,r-.012],[x-w/2,r+.002],[x-w/2+.005,r+.006],[x+w/2-.005,r+.006],[x+w/2,r+.002],[x+w/2+.004,r-.012]],x===-2.85?GOLD:SILVER,50);
 }
 box([-3.05,-.011,-.085],[.283,.055,.013],MAPLE);
 for(let s of [-1,1]){
   let y=s*.178,z=.095;
   tube([-1.904,y,z],[1.827,y,z],.0125,SILVER,14);
   for(let x of [-1.87,-1.48,-.77,-.42,.27,.57,.79,1.24,1.77]){
     let a=[x,y,z],p=[x,y*.652,z*.63];
     tube(p,a,.023,SILVER,16,.016,.65);oval(a,.026,SILVER,14);
     oval([x,y*1.118,z*1.11],[.016,.009,.015],SILVER,12);
     tube([x-.009,y*1.171,z*1.16],[x+.009,y*1.171,z*1.16],.0025,HOLE,5);
     tube([x+.03,y,z],[x+(.095+(sin(100*x)+1)*.039),y,z],.0184,SILVER,12);
     tube([x+.031,y,z],[x+.036,y,z],.019,HOLE);
   }
 }
 for(let x of [-1.39,-1.074,-.736,.365,.964,1.292,1.554]){
   let s=x<0?-1:1,r=x>1.5?.063:.074;
   sweep(2,[[.123,.099],[.146,.095],[.157,.086],[.159,r],[.12,r-.006]],BLACK,28,[x,0,0]);
   oval([x,0,.15],[r*.97,r*.97,.004],HOLE,16);
   hoop([x,0,.17],r+.01,.012,SILVER,2,48);
   hoop([x,0,.167],r-.006,.004,GOLD,2,36,.63);
   path([[x,s*r,.17],[x,s*.125,.167],[x,s*.169,.135],[x,s*.178,.095]],v=>.013+.006*sin(v*PI),SILVER,12);
 }
 for(let [i,x] of [-1.645,-1.223,-.91,-.549,-.34,.517,.822,1.14,1.445,1.719].entries()){
   let theta=i%2?.73:-.61,y=.163*sin(theta),z=.163*cos(theta),p=[x,y,z],s=theta>0?1:-1;
   let r=i%3?.053:.064;
   tube([x,.68*y,.68*z],p,r,BLACK,20,r*.951,.6);
   oval(p,[r,.042,.035],SILVER,18);
   path([[x,y,z],[x+.025,s*.163,.139],[x+.056,s*.178,.117],[x+.056,s*.178,.095]],.009,SILVER,10);
 }
 for(let s of [-1,1]){
   for(let j=0;j<3;j++){
     let x=1.24+j*.11, y=s*(.245+j*.012);
     path([[1.08+j*.25,.175*s,.091],[1.065+j*.25,y,.066],[x,y,.078],[x+.135,y,.102]],v=>.011+.008*v,SILVER);
     oval([x+.122,y,.103],[.077,.033,.019],SILVER,14);
   }
 }
 for(let [x0,x1,s,h] of [[-.83,-.34,1,.164],[-.498,-.288,-1,.165],[.126,.426,-1,.149],[.31,.61,1,.14],[-.285,-1.05,1,.102]]){
   let pt=[[x0,.18*s,.092],[x0,.172*s,h],[x1,.123*s,h+.017],[x1+.06,.075*s,h+.027]];
   path(pt,v=>.012+.006*v,SILVER,10);oval(pt[3],[.061,.04,.016],SILVER,18);
 }
 sweep(2,[[.106,.137],[.144,.122],[.155,.107],[.173,.107],[.176,.101],[.17,.091],[.136,.091]],BLACK,72);
 oval([0,0,.169],[.095,.095,.011],HOLE);
 // Rings on the underside cast a narrow contact shadow on the leather pad.
 batch('wind');
 path([[0,.192,.089],[0,.19,.183],[.002,.182,.205],[0,.158,.22],[0,.09,.218]],v=>.018+.005*sin(v*PI),SILVER,16);
 sweep(2,[[.173,0],[.174,.096],[.179,.11],[.193,.118]],CORK,64);
 sweep(2,[[.181,.112],[.183,.121],[.187,.126],[.198,.129],[.199,.127],[.205,.128],[.219,.124],[.226,.118],[.228,.115],[.228,.111],[.225,.109]],SILVER,96);
 hoop([0,0,.196],.127,.0018,GOLD,2,85);
 hoop([0,0,.226],.111,.00225,SILVER,2,85);
 surf(112,30,(u,v)=>[.11*cos(u*TAU)*(v+.000001),.11*sin(u*TAU)*(v+.000001),.258-.035*v*v],GLASS);
 batch('cameo');

 const profile=[[-1.75,.001],[-1.716,.265],[-1.67,.42],[-1.57,.558],[-1.435,.671],[-1.28,.749],[-1.105,.777],[-.957,.78],[-.77,.744],[-.60,.69],[-.486,.69],[-.403,.74],[-.363,.715],[-.34,.617],[-.249,.55],[-.108,.512],[.024,.511],[.173,.532],[.294,.592],[.363,.681],[.388,.784],[.428,.811],[.534,.824],[.67,.916],[.84,.993],[1.026,1.023],[1.235,.99],[1.427,.902],[1.587,.717],[1.692,.47],[1.762,.18],[1.771,.002]];
 function width(x){
   let i=0;while(i<profile.length-2&&profile[i+1][0]<x)i++;
   let w=profile[i],v=profile[i+1],g=profile[max(0,i-1)],h=profile[min(i+2,profile.length-1)],t=clamp((x-w[0])/(v[0]-w[0]));
   return mix(w[1],v[1],t*t*(3-2*t))+(v[0]-w[0])*t*(1-t)*((1-t)*(v[1]-g[1])/(v[0]-g[0])-t*(h[1]-w[1])/(h[0]-w[0]));
 }
 function height(x,y){
   let r=max(0,1-pow(abs(x-.005)/1.764,2.08));
   let rel=abs(y)/max(width(x),.001);
   return .029+.178*pow(r,1.32)*pow(max(0,1-rel*rel),1.19)-.007*exp(-((rel-.927)**2)/.0018);
 }
 let outline=(u,s,off=0)=>{let x=.01-1.76*cos(PI*u);return [x*(1-off),s*width(x)*(1-off)];};
 surf(149,44,(u,v)=>{let [x,y]=outline(u,2*v-1);return [x,y,height(x,y)]},TABLE);
 surf(98,16,(u,v)=>{let [x,y]=outline(u,2*v-1);return [x,y,-.292-.63*height(x,y)]},RIB);
 for(let s of [-1,1]){
   surf(152,2,(u,v)=>[...outline(u,s,.014),mix(-.303,.017,v)],RIB,(u,v)=>.57+.41*sin(PI*v));
   for(let z of [.016,-.303]){
     surf(160,2,(u,v)=>[...outline(u,s),z+mix(-.016,.013,v)],VARNISH);
     path(samples(148,u=>[...outline(u,s),z+.009]),.0095,EDGE,7);
     path(samples(148,u=>[...outline(u,s),z-.012]),.006,BIND,7,.72);
   }
   for(let [off,r,m] of [[.034,.0054,HOLE],[.044,.0037,HOLE],[.039,.003,MAPLE]]){
      path(samples(169,u=>{let [x,y]=outline(u,s,off);return[x,y,height(x,y)+.001];}),r,m,6);
   }
   // Sound holes: asymmetric eyes and a narrow lip over a dark-lined channel.
   let fh=t=>{
     let x=-.238+.866*t,y=.311+.126*t+.038*sin(TAU*t+.25)-.021*sin(TAU*2*t+.38);
     return [x,s*y];
   };
   for(let j of [-1,1]){
     path(samples(94,v=>{let [x,y]=fh(.051+.877*v);y+=j*(.012+.014*sin(PI*v));return[x,y,height(x,y)+.003];}),.005,BIND,6,.66);
   }
   surf(100,6,(u,v)=>{let [x,y]=fh(u);y+=(v*2-1)*(.014+.016*sin(u*PI));return [x,y,height(x,y)+.004]},HOLE);
   for(let t of [0,1]){
      let [x,y]=fh(t),r=t?.066:.049;
      surf(38,4,(u,v)=>{let a=x+r*cos(u*TAU)*v,b=y+r*sin(u*TAU)*v;return[a,b,height(a,b)+.0042]},HOLE);
      path(samples(34,u=>{let a=x+r*cos(u*TAU),b=y+r*sin(u*TAU);return [a,b,height(a,b)+.0048]}),.005,BIND);
   }
   for(let w of [-1,1]){
     let [x,y]=fh(.45);path(samples(10,t=>{let a=x+.028*w*t,b=y+.065*t*w;return[a,b,height(a,b)+.004]}),v=>.013*(1-v)+.0001,HOLE,5);
   }
 }
 // Maple neck, ebony board and carved scroll.
 sweep(0,[[-3.605,.052],[-3.346,.122],[-3.11,.099],[-2.78,.102],[-2.25,.118],[-1.965,.132],[-1.849,.161],[-1.695,.16]],MAPLE,28,[0,0,.107],[1,1,1.37]);
 function neck(u,v){
   let x=mix(-3.385,-.645,u),y=(2*v-1)*mix(.121,.216,u);
   return [x,y,.274+.161*u-.031*(2*v-1)**2];
 }
 surf(14,18,neck,ONYX);
 for(let w of [0,1]){
   surf(18,1,(u,v)=>add(neck(u,w),[0,0,-.062*v]),ONYX,.74);
   surf(18,1,(u,v)=>add(neck(w,u),[0,0,-.062*v]),ONYX,.74);
 }
 surf(5,10,(u,v)=>add(neck(u,v),[0,0,-.062]),ONYX,.6);
 path(samples(14,t=>add(neck(0,t),[0,0,.009])),.02,BLACK,10);
 path([[-3.35,0,.16],[-3.65,0,.135],[-3.87,0,.008],[-4.02,0,.045],[-4.09,0,.132]],v=>.106+.032*v,MAPLE,14);
 for(let s of [-1,1]){
   oval([-4.05,s*.071,.13],[.151,.068,.163],VARNISH,24);
   path(samples(55,t=>[-4.05+(.156-.142*t)*cos(9.8*t),s*(.119+.067*t),.132+(.153-.132*t)*sin(9.8*t)]),.019,EDGE,9);
   for(let j=0;j<2;j++){
     let x=-3.45-.188*j-(s<0?.087:0),z=.162-(x+3.45)*-.15;
     tube([x,0,z],[x,s*.221,z],.03,ONYX,10);
     oval([x,s*.267,z],[.054,.076,.084],ONYX);
     oval([x,s*.333,z],.015,GOLD,10);
   }
 }
 // A pierced and tapered bridge built from curved strips and separate carved feet.
 function archY(y){return .563-1.28*y*y;}
 function plank(l,r){
   for(let w of [-1,1])surf(28,2,(u,v)=>[.156+.024*w,...lerp(l(u),r(u),v)],MAPLE);
   for(let g of [l,r])surf(28,1,(u,v)=>[.132+.048*v,...g(u)],MAPLE,.69);
 }
 for(let s of [-1,1]){
   oval([.156,s*.163,.202],[.037,.077,.019],MAPLE,18,.84);
   plank(t=>[s*(.139-.064*sin(1.47*t)),.21+.109*t],t=>[s*(.186-.044*sin(2.30*t)),.21+.119*t]);
   plank(t=>[s*(.04+.09*t),.29+.017*cos(PI*t)],t=>[s*(.052+.153*t),.352+.014*cos(PI*t)]);
   plank(t=>[s*(.16+.036*t),.297+.023*t],t=>[s*(.163+.056*t),.336+.039*t]);
   oval([.156,s*.212,.368],[.021,.018,.028],MAPLE,14);
   plank(t=>[s*(.005+.078*sin(PI*t)),.329+.164*t],t=>[s*(.134+.044*cos(TAU*t)),.327+.164*t]);
   plank(t=>[s*(.138+.049*t),.467-.032*t],t=>[s*(.128+.09*t),.491-.043*t]);
   oval([.156,s*.211,.422],[.021,.016,.031],MAPLE,16);
   path(samples(26,t=>[.156,s*(.043+.028*cos(TAU*t)),.403+.035*sin(TAU*t)]),.009,MAPLE);
 }
 plank(t=>[mix(-.145,.145,t),.286+.029*sin(t*PI)],t=>[mix(-.145,.145,t),.343+.021*sin(t*PI)]);
 plank(t=>[mix(-.216,.216,t),archY(mix(-.216,.216,t))-.074],t=>[mix(-.216,.216,t),archY(mix(-.216,.216,t))]);
 function saddle(u,v){
   let x=.708+u*.971+.028*(2*v-1)**2*(1-u),w=.096+.156*(1-u)**3+.026*u*u;
   return[x,(2*v-1)*w,mix(.401,.104,u)-.034*(2*v-1)**2+.041*sin(PI*u)];
 }
 surf(28,16,saddle,ONYX);
 for(let w of [0,1]){
   surf(18,1,(u,v)=>add(saddle(u,w),[0,0,-.064*v]),ONYX,.72);
   surf(18,1,(u,v)=>add(saddle(w,u),[0,0,-.064*v]),ONYX,.75);
 }
 for(let u of [.026,.038])path(samples(16,v=>add(saddle(u,v),[0,0,.006])),.006,BIND);
 for(let s of [-1,1]){
   path([[1.52,s*.052,.08],[1.75,s*.058,.057],[1.788,s*.038,-.101],[1.803,0,-.125]],.013,BLACK);
 }
 tube([1.672,0,-.135],[1.856,0,-.135],.041,ONYX,20);
 oval([1.852,0,-.135],[.02,.063,.063],ONYX);
 for(let j=0;j<4;j++){
   let w=(j-1.5)/1.5,y=w*.168,z=archY(y),p=[.156,y,z+.004],q=add(saddle(.114,.5+.356*w),[0,0,.026]);
   oval(q,[.039,.021,.019],SILVER,14);
   oval([.813,y,.40],.011,GOLD,8);
   let r=.0032+j*.00143;
   tube(p,q,r,STRING,9);
   tube([.602,y*.956,.45],q,r+.0034,j%2?PERN:WIRE,8);
   let tip=[-3.385,.095*w,.292-.02*w*w];
   tube(tip,p,r,STRING,10);
   tube([-3.54-j*.063,.05*w,.13],tip,r,SILVER,7);
   tube(tip,lerp(tip,p,.061),r+.0027,j%2?WIRE:PERN,7);
 }
 batch('fiddle');
 // A viola/cello endpin and custom tailpiece inlays distinguish the four voices.
 tube([1.787,0,-.131],[2.85,0,-.131],.016,SILVER,14);
 oval([2.86,0,-.131],[.056,.03,.03],ONYX);
 batch('endpin');
 for(let j=0;j<4;j++){
   let petals=4+j;
   path(samples(82,t=>{
      let r=.024+.039*(.5+.5*cos(petals*TAU*t));return add(saddle(.458+r*cos(TAU*t),.5+r*3.6*sin(TAU*t)),[0,0,.005]);
   }),.0038,GOLD,6);
   oval(add(saddle(.458,.5),[0,0,.007]),[.014,.014,.007],PEARL,10);
   batch('flower',zero,j+1);
 }
 // Bow hair ribbon: a dark permambuco arc, turned silver screw, mother-of-pearl frog.
 sweep(1,[[-3.645,.025],[-3.629,.054],[-3.603,.056],[-3.602,.05],[-3.557,.05],[-3.541,.056],[-3.51,.055]],SILVER,16,[0,0,.147]);
 box([0,-3.216,.079],[.052,.258,.078],ONYX);
 box([0,-3.177,.023],[.054,.219,.017],PEARL);
 box([0,-2.982,.042],[.057,.045,.044],SILVER);
 for(let w of [-1,1]){
   oval([.052*w,-3.193,.09],[.005,.032,.032],PEARL);
   hoop([.053*w,-3.193,.09],.037,.0048,SILVER,0);
 }
 function stick(v){return [0,mix(-3.537,3.562,v),.151-.07*sin(PI*v)];}
 path(samples(38,stick),t=>.042-.02*t,PERN,12);
 tube(stick(.081),stick(.156),.044,ONYX,12);
 tube(stick(.156),stick(.206),.042,SILVER,16);
 for(let i=0;i<29;i++)hoop(stick(.156+.00177*i),.042,.00172,HOLE,1,12);
 path([[0,3.49,.144],[0,3.562,.149],[0,3.601,.104],[0,3.628,.048],[0,3.656,.014]],v=>.025+v*.023,PERN,12);
 box([0,3.593,.018],[.039,.092,.012],MAPLE);
 box([0,.318,.002],[.049,3.308,.0039],HAIR,.84);
 for(let i=0;i<28;i++){
   let x=(i/27-.5)*.099;
   tube([x,-3,.0051+.002*sin(i*66)],[x+.0012*sin(i),3.576,.005],.0013,HAIR,4,.0015,.67+.32*(.5+.5*sin(i*16)));
 }
 batch('bow');
 gl.bindVertexArray(null);
 return segments;
}
