const vertex=`#version 300 es
precision highp float;
layout(location=0)in vec3 position;
layout(location=1)in vec3 normal;
layout(location=2)in float material;
layout(location=3)in vec2 uv;
layout(location=4)in float occlusion;
uniform mat4 model;
uniform mat3 turn,viewAxis;
uniform vec3 origin,offset,eye;
uniform vec2 lens;
uniform float time,seat;
uniform int moving;
out vec3 P,N,L;
out vec2 UV;
out float AO,depthZ;
flat out int M;
void main(){
 vec3 a=turn*position+offset;
 int mat=int(material+.1);
 if(mat==13){
   a.y+=.0023*sin(time*54.+seat*15.)*sin((a.x+3.385)*.899);
 }
 vec3 w=(model*vec4(a,0.)).xyz+origin;
 P=w;N=normalize(mat3(model)*(turn*normal));L=a;AO=occlusion;M=mat;UV=uv;
 vec3 p=(w-eye)*viewAxis;depthZ=p.z;
 gl_Position=vec4(p.xy*lens,p.z*1.00030-.016,p.z);
}`;
const fragment=`#version 300 es
precision highp float;
precision highp int;
in vec3 P,N,L;
in vec2 UV;
in float AO,depthZ;
flat in int M;
uniform mat3 viewAxis;
uniform vec3 eye;
uniform vec2 targetSize;
uniform sampler2D grains,room,portrait,incoming;
uniform float seat,time,focus,iris,vol;
out vec4 pixel;
float square(float a){return a*a;}
float G(float a){return exp(-a*a);}
float satin(float a){a=max(0.,a);a*=a;a*=a;return a*a;}
float soft(float low,float high,float x){return 1.-smoothstep(low,high,x);}
float fog(float z){return .5+.49*clamp((1.-focus/max(z,.0001))*1.56,-1.,1.);}
vec3 reflection(vec3 R,float rough){
 // Dark velvet and tall luminous gobos break up the curved metal reflections.
 vec3 film=texture(room,vec2(.5+.475*R.x,.5-.47*R.y),rough*4.).rgb;
 float f=R.x*.83+R.y*.52-.31*R.z,h=R.y-.21*R.x+.27*R.z;
 vec3 k=film*film*.86+vec3(.019,.021,.025);
 float key=abs(f+.46),upper=abs(h-.68);
 k+=vec3(1.04,1.,.92)*(.48*G(key/.30)+1.9*soft(.065,.098+rough*.14,key)*smoothstep(-.41,.1,R.y));
 k+=vec3(.46,.71,1.02)*(.57*G((h+.89)/.22)+1.71*soft(.048,.066+rough*.21,abs(f-.67))*smoothstep(-.8,.1,R.z));
 k+=vec3(1.,.56,.22)*(.86*G((h+.35)/.16)+1.40*soft(.018,.035+rough*.18,upper));
 k+=vec3(1.,.88,.72)*2.45*G((R.z+.14-.23*R.x)/(.019+.033*rough))*smoothstep(-.24,.30,R.x);
 k*=.4+.6*smoothstep(-.21,.025,abs(h-.06)-.098);
 k+=vec3(1.,.76,.46)*pow(max(dot(R,normalize(vec3(.36,.79,-.41))),.0),220.)*8.;
 return k;
}
void main(){
 vec3 V=normalize(eye-P),n=normalize(N);
 if(dot(n,V)<0.)n=-n;
 vec3 X=normalize(vec3(.47,.74,.88)),Y=normalize(vec3(-.86,.62,-.22));
 float nv=clamp(dot(n,V),0.,1.),fres=pow(1.-nv,4.);
 float diffuse=clamp(dot(n,X),0.,1.);
 float key=max(0.,dot(n,normalize(vec3(-.22,-.33,1.))));
 float rim=max(0.,dot(n,Y));
 vec3 R=reflect(-V,n);
 float tex1=texture(grains,L.xy*4.66+L.zy*2.511).x;
 float tex2=texture(grains,L.xz*21.2+L.zy*28.14).y;
 vec3 env=reflection(R,.15);
 vec3 a=vec3(.018),spec=vec3(.015);
 vec3 lamp=vec3(1.29,.786,.39)*(diffuse*1.17+.10)+vec3(.28,.52,.73)*(.21+rim*.87)+vec3(.33,.22,.15)*key;
 float stroke=pow(max(dot(R,X),0.),170.);
 float blade=pow(max(dot(R,Y),0.),120.);
 vec3 flash=vec3(1.4,1.22,.89)*stroke+vec3(.58,.83,1.1)*blade;
 float shine=.08,ao=AO;
 float grain=L.y+.22*L.z;
 float g0=texture(grains,vec2(L.x*.34,grain*1.49)).z-.5;
 float g1=texture(grains,vec2(L.x*.15,grain*18.+g0*.10)).x;
 float g2=texture(grains,vec2(L.x*.56,grain*2.8+g0*.042)).y;
 float flaw=texture(grains,vec2(L.x*7.8,grain*.14)).y;
 float back=0.;
 if(M==1 || M==4){
   if(seat<.1) {
      float angle=atan(L.z,L.y);
      g1=texture(grains,vec2(.23*L.x,angle*1.33)).x;
      g2=texture(grains,vec2(.11*L.x,angle*.251)).y;
   }
   a=vec3(.012,.008,.008)*(.51+1.17*g1+.61*g2);
   if(M==4)a*=.54;
   spec=env*(.034+.36*fres)*(.51+.51*g1)+flash*.35;
   if(seat<.1){
     ao*=1.-.66*soft(.12,.189,length(L.xy));
     ao*=.51+.49*smoothstep(.047,.169,abs(L.z));
   }
 }else if(M==2||M==6||M==13||M==16){
   vec3 alloy=M==6?vec3(.93,.466,.11):(M==16?vec3(.46,.09,.017):vec3(.69,.74,.79));
   if(M==13&&seat==4.)alloy=mix(alloy,vec3(.87,.37,.16),smoothstep(-.05,.01,L.y));
   a=alloy*(.025+.03*tex1);
   spec=(env*(.84+.10*tex1+.08*tex2)+flash*1.18)*alloy;
   if(M==13){
      float wind=.87+.13*sin(L.x*491.);
      spec*=wind;a+=alloy*.116;
   }
 }else if(M==3){
   vec2 uv=L.xy/.11,sc=vec2(dot(P-vec3(0.),viewAxis[0]),dot(P,viewAxis[1]));
   float radius=length(uv);
   float tilt=-.505+.035*sin(time*.335);
   vec2 xy=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*uv;
   vec2 st=vec2(.5)+vec2(xy.x,-xy.y)*(.472+.083*dot(uv,uv))+vec2(.059*V.x,-.04*V.y);
   vec3 image=texture(portrait,st).rgb;
   vec3 glossy=pow(image,vec3(2.05))*(.93+.1*tex2);
   glossy*=1.-.78*smoothstep(.67,1.,radius);
   glossy+=env*(.028+.51*smoothstep(.72,1.,radius))+vec3(.006,.012,.019);
   glossy+=vec3(.78,.9,1.)*.31*G((xy.y-.62-xy.x*.23)/.04)*smoothstep(-.26,.3,xy.x);
   glossy+=vec3(1.,.57,.24)*.25*G((xy.y+.65-xy.x*.28)/.037)*smoothstep(-.82,.2,-xy.x);
   if(iris>0.){
     vec2 film=gl_FragCoord.xy/targetSize;
     vec2 go=mix(vec2(.5)+(film-.5)*(.59+radius*.45),film,smoothstep(.21,.91,iris));
     vec4 through=texture(incoming,go);
     float q=smoothstep(.026+.51*radius,.61+.39*radius,iris);
     vec3 silver=pow((1.-exp(-glossy*1.45)),vec3(.48));
     pixel=vec4(mix(silver,through.rgb,q),mix(fog(depthZ),through.a,q));return;
   }
   a=vec3(0.);spec=glossy;
 }else if(M==5){
   a=vec3(.0018,.0008,.0005);spec=vec3(0.);
 }else if(M==8||M==9||M==18||M==11){
   float q=L.y+.018*sin(L.x*3.2)+.00079*g0;
   float bands=sin(q*376.+2.4*sin(5.5*L.x+q*18.)+.26*g1);
   float ripple=sin(L.x*86.+sin(17.*L.y+2.*L.x)*.78+g0*.81+L.z*3.45);
   float silk=sin(L.x*35.+.54*sin(17.*L.y)+V.x*7.2+L.y*2.1+g0);
   float figure=.89+.104*silk+.112*ripple;
   float colour=.69+.42*g1+.25*g2+.064*bands;
   if(M==9)figure=.87+.11*sin((L.x+.2*L.y)*84.+V.y*7.5)+.17*ripple;
   a=seat<1.5?vec3(.38,.092,.016):seat<2.5?vec3(.289,.040,.012):seat<3.5?vec3(.272,.062,.015):vec3(.23,.050,.014);
   vec3 honey=vec3(.74,.329,.083);
   float burn=.5+.5*sin(L.x*5.+L.y*5.+sin(3.*L.x)+seat*1.7);
   a=mix(a*.49,honey*(seat==1.?.83:.64),(.10+.53*burn)*(.6+.46*g2));
   if(seat>1.5&&seat<2.5)a*=vec3(.93,.46,.59); else if(seat>2.5&&seat<3.5)a*=vec3(.68,.62,.59); else if(seat>3.5)a*=vec3(.46,.33,.26);
   if(M==11)a=vec3(.202,.035,.011);
   if(M==18)a=vec3(.32,.080,.018);
   if(M==9)a*=.56;
   a*=figure*colour;
   float coat=.019+.26*fres;
   float cloud=.22+.32*flaw+.43*g1;
   spec=env*coat*cloud+flash*.58*cloud;
   spec+=vec3(1.11,.53,.12)*.25*pow(max(0.,dot(R,vec3(.33,.56,.76))),14.)*(.32+.84*g1);
   if(M==8){
     float x=L.x,y=abs(L.y),board=1.-smoothstep(.18,.28,y);
     ao*=1.-board*.82*soft(-.649,-.439,x);
     ao*=1.-.68*soft(.093,.211,y)*smoothstep(.51,.87,x);
     ao*=1.-.69*G((x-.127)/.116)*soft(.207,.355,y);
     ao*=1.-.45*G((x+.218)/.068);
     ao*=1.-.26*G((x-.782)/.092)*soft(.18,.29,y);
     ao*=1.-.33*G((x-.136)/.048)*G((y-.169)/.083);
   }
 }else if(M==10 || M==7||M==15||M==17){
   a=M==10?vec3(.712,.4,.159):M==7?vec3(.49,.19,.046):M==15?vec3(.267,.066,.013):vec3(.373,.186,.083);
   a*=.53+.37*g1+.20*g2+.24*flaw;
   spec=env*(.024+.14*fres)+flash*.20;
 }else if(M==12){
   a=vec3(.825,.628,.347)*(.74+.34*g1);
   spec=env*.084+vec3(.16,.12,.085);
 }else{
   a=vec3(.723,.75,.671);
   spec=env*.53;
 }
 vec3 col=(a*lamp+spec)*ao*(.95+.09*vol);
 float zone=clamp(1.-length(P.xy)*.031,.65,1.);
 col*=zone;
 float haze=smoothstep(5.,18.,depthZ);
 col=mix(col,vec3(.009,.011,.021),haze*.62);
 col=pow(max(vec3(0.),1.-exp(-col*1.48)),vec3(.48));
 pixel=vec4(col,fog(depthZ));
}`;
const screenVertex=`#version 300 es
precision highp float;
out vec2 vuv;
void main(){
 vuv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(vuv*2.-1.,0.,1.);
}`;
const skyFragment=`#version 300 es
precision highp float;
in vec2 vuv;
uniform sampler2D room;
uniform vec2 displacement;
uniform float bank,vol;
out vec4 pixel;
void main(){
 vec2 p=(vuv-.5)*vec2(1.,-1.);
 vec2 uv=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*p*.50+.5+displacement;
 vec3 roomcol=texture(room,uv).rgb;
 pixel=vec4(roomcol*(.67+.084*vol),1.);
}`;
const postFragment=`#version 300 es
precision highp float;
in vec2 vuv;
uniform sampler2D exposed;
uniform vec2 size;
uniform float time,quality;
out vec4 pixel;
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
void main(){
 vec2 p=vuv-.5;
 vec4 c=texture(exposed,vuv);
 float r=abs(2.*c.a-1.)*size.y*.009;
 vec3 col=c.rgb;
 if(r>.44){
   vec2 o=vec2(1.,0.);
   mat2 spiral=mat2(-.737369,.67549,-.67549,-.737369);
   float w=1.;
   int cnt=quality>.5?19:8;
   for(int i=0;i<19;i++){
     if(i>=cnt)break;
     o=spiral*o;
     float t=(float(i)+.8)/float(cnt);
     vec4 h=texture(exposed,vuv+o*sqrt(t)*r/size);
     float weight=mix(.14,1.,smoothstep(.01,.65,abs(h.a-c.a)*-2.+.87));
     col+=h.rgb*weight;w+=weight;
   }
   col/=w;
 }
 vec3 bloom=textureLod(exposed,vuv,3.8).rgb;
 vec3 wide=textureLod(exposed,vuv,5.4).rgb;
 col+=(bloom*bloom*bloom*.295+wide*wide*.122)*vec3(1.05,.91,.78);
 float shade=1.-.74*dot(p,p);
 col*=shade;
 col=clamp((col-.034)*1.088,0.,1.);
 col+=vec3(.008,.011,.024)*(1.-col);
 col+=.027*(hash(gl_FragCoord.xy+floor(time*24.)*2.61)-.5);
 pixel=vec4(col,1.);
}`;
const dustV=`#version 300 es
precision highp float;
layout(location=0)in vec4 seed;
uniform float time,focus,scale,emission;
uniform mat3 viewAxis;
uniform mat4 model;
uniform vec2 lens;
uniform vec3 eye,origin;
out float intensity;
void main(){
 vec3 loc=seed.xyz;
 float i=seed.w;
 loc+=vec3(.047*sin(time*.79+i*6.),.091*cos(time*.66+i*8.),.027*sin(time*2.+i));
 if(emission>0.){
    float u=fract(i*3.13+time*.72);
    loc=vec3(-.176,-.081,.559)+vec3(.034*sin(i*55.)+.04*cos(time*7.+i*6.),.029*cos(i*124.),.001)+u*vec3(.138*sin(i*53.),.249*sin(i*43.),.14*abs(sin(i*1.2)));
    loc=(model*vec4(loc,0.)).xyz+origin;
    intensity=emission*(1.-u)*(.73+.48*sin(i*35.));
 }else intensity=.075+.34*pow(fract(i*125.7),5.);
 vec3 p=(loc-eye)*viewAxis;
 gl_Position=vec4(p.xy*lens,p.z*1.0003-.016,p.z);
 float q=abs(1.-focus/max(p.z,.01));
 float px=scale*(emission>0.?.0022:.0029);
 gl_PointSize=clamp(px*(1.2+1.54*fract(i*135.54)+q*3.4),1.,37.);
 intensity/=1.+q*2.;
}`;
const dustF=`#version 300 es
precision highp float;
in float intensity;
out vec4 pixel;
void main(){
 float r=length(gl_PointCoord-.5)*2.;
 float a=(1.-smoothstep(.06,1.,r))*intensity;
 pixel=vec4(vec3(1.,.81,.56)*a,0.);
}`;
const batonV=`#version 300 es
precision highp float;
layout(location=0)in vec4 seed;
uniform float time,transfer,scale;
uniform mat3 viewAxis;
uniform vec2 lens;
uniform vec3 eye,fromPoint,toPoint,bend;
out float intensity;
void main(){
 float w=seed.w,j=fract(w*1.536),u=clamp(transfer-j*j*.27,0.,1.);
 float gain=4.*u*(1.-u);
 vec3 c=mix(fromPoint,toPoint,u)+bend*.32*gain;
 vec3 trail=(viewAxis*vec3(.12*cos(w*2.1+time*2.),.17*sin(w*.4+time*3.),.16*cos(w*.7)))*j*j;
 c+=trail+gain*vec3(.13*sin(21.*u),.17*cos(15.*u),.31+.18*sin(9.*u));
 vec3 p=(c-eye)*viewAxis;gl_Position=vec4(p.xy*lens,p.z*1.00030-.016,p.z);
 float f=smoothstep(.0,.14,transfer)*(1.-smoothstep(.80,1.,transfer));
 gl_PointSize=max(1.,(j<.028?.089:.0038+.013*fract(951.*w))*scale);
 intensity=(j<.028?.25:.41+.49*fract(w*6.17))*f*(1.-j*.82);
}`;
const batonF=`#version 300 es
precision highp float;
in float intensity;
out vec4 pixel;
void main(){
 float r=length(gl_PointCoord-.5)*2.;
 pixel=vec4(vec3(1.,.57,.21)*intensity*(exp(-r*r*13.)+.111*(1.-smoothstep(.0,1.,r))),0.);
}`;

