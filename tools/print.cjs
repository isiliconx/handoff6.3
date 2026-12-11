'use strict';
// Linux offscreen print adapter. The browser still uses stock WebGL2; the shaders, camera and meshes are shared.
const fs=require('fs');
const koffi=require('koffi');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const W=+(process.argv[2]||1280),H=W*9/16,fps=24;
const egl=koffi.load('libEGL.so.1'),gles=koffi.load('libGLESv2.so.2');
const F=(lib,name,ret,args)=>lib.func(name,ret,args.split(' ').filter(Boolean).map(x=>({i:'int',p:'void *',b:'uint8',l:'intptr_t',f:'float',s:'str',u:'uint32'}[x]||x)));
function e(name,ret,args,...v){return F(egl,'egl'+name,ret,args)(...v);}
let D=e('GetPlatformDisplay','void *','i p p',0x31dd,null,null);
if(!D||!e('Initialize','int','p p p',D,null,null))throw Error('No surfaceless Mesa EGL display');
let cfg=Buffer.alloc(8),cfgN=Buffer.alloc(4);
let attributes=Int32Array.of(0x3033,1,0x3040,0x40,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3038);
e('ChooseConfig','int','p p p i p',D,attributes,cfg,1,cfgN);
if(!cfgN.readInt32LE())throw Error('No pbuffer config');
let config=cfg.readBigUInt64LE();
let surf=e('CreatePbufferSurface','void *','p p p',D,config,Int32Array.of(0x3057,W,0x3056,H,0x3038));
let ctx=e('CreateContext','void *','p p p p',D,config,null,Int32Array.of(0x3098,3,0x3038));
if(!surf||!ctx||!e('MakeCurrent','int','p p p p',D,surf,surf,ctx))throw Error('Cannot bind EGL context');
const g=F(gles,'glGetString','str','u');
console.error('OpenGL ES:',g(0x1f02),g(0x1f01));
const gl={
 VERTEX_SHADER:0x8b31,FRAGMENT_SHADER:0x8b30,COMPILE_STATUS:0x8b81,LINK_STATUS:0x8b82,ELEMENT_ARRAY_BUFFER:0x8893,ARRAY_BUFFER:0x8892,
 FLOAT:0x1406,STATIC_DRAW:0x88e4,TEXTURE0:0x84c0,TEXTURE_2D:0xde1,RGBA:0x1908,RGBA8:0x8058,UNSIGNED_BYTE:0x1401,UNSIGNED_INT:0x1405,
 TEXTURE_WRAP_S:0x2802,TEXTURE_WRAP_T:0x2803,REPEAT:0x2901,CLAMP_TO_EDGE:0x812f,TEXTURE_MIN_FILTER:0x2801,TEXTURE_MAG_FILTER:0x2800,
 LINEAR:0x2601,LINEAR_MIPMAP_LINEAR:0x2703,FRAMEBUFFER:0x8d40,COLOR_ATTACHMENT0:0x8ce0,RENDERBUFFER:0x8d41,DEPTH_COMPONENT24:0x81a6,
 DEPTH_ATTACHMENT:0x8d00,FRAMEBUFFER_COMPLETE:0x8cd5,BLEND:0xbe2,DEPTH_TEST:0xb71,DEPTH_BUFFER_BIT:0x0100,TRIANGLES:4,ONE:1,POINTS:0};
let argsMap={
 CreateProgram:['uint32',''],CreateShader:['uint32','i'],AttachShader:'u u',CompileShader:'u',LinkProgram:'u',UseProgram:'u',GetUniformLocation:['int','u s'],Uniform1i:'i i',Uniform1f:'i f',
 BindVertexArray:'u',BindBuffer:'u u',EnableVertexAttribArray:'u',ActiveTexture:'u',BindTexture:'u u',TexParameteri:'u u i',GenerateMipmap:'u',
 BindFramebuffer:'u u',BindRenderbuffer:'u u',FramebufferTexture2D:'u u u u i',RenderbufferStorage:'u u i i',FramebufferRenderbuffer:'u u u u',
 CheckFramebufferStatus:['uint32','u'],Viewport:'i i i i',Disable:'u',Enable:'u',Clear:'u',BlendFunc:'u u',DepthMask:'b',DrawArrays:'u i i',GetError:['uint32',''],Finish:'',ReadPixels:'i i i i u u p'};
const low=s=>s[0].toLowerCase()+s.slice(1);
for(let [n,args] of Object.entries(argsMap)){
 let [ret,s]=typeof args==='string'?['void',args]:args,call=F(gles,'gl'+n,ret,s);
 gl[low(n)]=(...a)=>call(...a.map(v=>v===null?0:typeof v==='boolean'?Number(v):v));
}
for(let n of ['VertexArray','Buffer','Texture','Framebuffer','Renderbuffer']){
 let gen=F(gles,'glGen'+n+'s','void','i p'),del=F(gles,'glDelete'+n+'s','void','i p');
 gl['create'+n]=()=>{let b=new Uint32Array(1);gen(1,b);return b[0]};
 gl['delete'+n]=id=>del(1,Uint32Array.of(id));
}
for(let n of ['Shader','Program']){
 let get=F(gles,'glGet'+n+'iv','void','u u p'),log=F(gles,'glGet'+n+'InfoLog','void','u i p p');
 gl['get'+n+'Parameter']=(a,b)=>{let r=new Int32Array(1);get(a,b,r);return r[0]};
 gl['get'+n+'InfoLog']=(a)=>{let r=Buffer.alloc(12000);log(a,r.length,null,r);return r.toString().split('\0')[0]};
}
const shaderString=gles.func('glShaderSource','void',['uint32','int','const char **','void *']);
gl.shaderSource=(id,s)=>shaderString(id,1,[s],null);
for(let n of [2,3]){
 let set=F(gles,'glUniform'+n+'fv','void','i i p');
 gl['uniform'+n+'fv']=(l,a)=>set(l,1,new Float32Array(a));
}
for(let n of [3,4]){
 let set=F(gles,'glUniformMatrix'+n+'fv','void','i i b p');
 gl['uniformMatrix'+n+'fv']=(l,t,a)=>set(l,1,+t,a);
}
let data=F(gles,'glBufferData','void','u l p u'),attr=F(gles,'glVertexAttribPointer','void','u i u b i l'),draw=F(gles,'glDrawElements','void','u i u l');
gl.bufferData=(mode,ar,usage)=>data(mode,ar.byteLength,ar,usage);
gl.vertexAttribPointer=(i,s,f,n,h,p)=>attr(i,s,f,+n,h,p);gl.drawElements=draw;
let tex=F(gles,'glTexImage2D','void','u i i i i i u u p'),subtex=F(gles,'glTexSubImage2D','void','u i i i i i u u p');
function pixels(c){return c.getContext('2d').getImageData(0,0,c.width,c.height).data}
gl.texImage2D=(...a)=>{if(a.length===9)return tex(...a);let [q,l,f,type,b,c]=a;tex(q,l,f,c.width,c.height,0,type,b,pixels(c));}
gl.texSubImage2D=(q,l,x,y,t,b,c)=>subtex(q,l,x,y,c.width,c.height,t,b,pixels(c));
const document={createElement:()=>createCanvas(32,32)};
let script=['cues','score','geometry','light','shaders','lantern'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
if(process.argv[3]==='plates'){
 script=script.replace('gl.drawArrays(gl.TRIANGLES,0,3);\n      gl.enable(gl.DEPTH_TEST);','gl.clear(16384);gl.enable(gl.DEPTH_TEST);')
  .replace('let a=place(id,t),delta','if(id!==c.id)continue;let a=place(id,t),delta')
  .replace("if(m.role==='bow'){","if(m.role==='bow')continue;if(m.role==='bow'){")
  .replace('gl.drawArrays(gl.POINTS,0,N);','').replace('gl.drawArrays(gl.POINTS,0,96)','')
  .replace('if(r>.44){','if(false){').replace('pixel=vec4(col,1.);','pixel=vec4(col,c.a>.004?1.:0.);')
  .replace('float shade=1.-.74*dot(p,p);','float shade=1.;')
  .replace('lens=[2.59*height/width,2.59]','lens=[18/cam.span,18*width/height/cam.span]')
  .replace('let cam=camera(t,route,quiet);','let cam=camera(t,route,quiet);t=0;');
 script+='\nplace=i=>({P:[0,0,0],M:matrix(v=>v),roll:0,size:1});camera=t=>{let it=Math.round(t),id=it%5,macro=it>=5,x=macro||id===0?0:-.8;return {id,F:[x,0,.20],eye:[x,0,9.2],bank:0,iris:0,span:macro?(id===0?2.12:3.46):7.81}};';
}
const api=new Function('document','Path2D',script+'\nreturn {lantern,HOME};')(document,Path2D);
const engine=api.lantern({getContext:()=>gl});engine.resize(W,H);
let image=Buffer.alloc(W*H*4),at=Date.now(),total=0;
function print(frame,route=api.HOME){
  engine.draw(frame/fps,route,1);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,image);
  let err=gl.getError();if(err)throw Error('GL: '+err.toString(16));
  let offset=0;while(offset<image.length)offset+=fs.writeSync(1,image,offset,image.length-offset);
  total++;
  if(total===1||total%24===0)console.error('frame',frame,'count',total,'ms/frame',((Date.now()-at)/total).toFixed(1));
}
if(process.argv[3]==='plates'){for(let i=0;i<10;i++)print(i*fps)}else if(process.argv[3]==='matrix'){
 for(let a=0;a<5;a++)for(let b=0;b<5;b++)if(a!==b){
   let take=[[0,a],[8,b],[24,(b+1)%5]];
   for(let d of [-38,-22,-11,-5,0,15,38])print(120+d,take);
 }
}else for(let s of process.argv.slice(3)){
 let [start,end]=s.split(':').map(Number);
 for(let j=start;j<(end||start+1);j++)print(j);
}
console.error('finish',total,'frames',((Date.now()-at)/total).toFixed(1),'ms/frame');
