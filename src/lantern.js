function lantern(canvas){
 let gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance',depth:true});
 if(!gl)throw Error('WebGL 2 is needed. Open this file in a recent browser with graphics acceleration enabled.');
 function program(v,f){
   let p=gl.createProgram();
   for(let [a,b] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
     let sh=gl.createShader(a);gl.shaderSource(sh,b);gl.compileShader(sh);
     if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
     gl.attachShader(p,sh);
   }
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
   let loc={};
   return (uniforms)=>{
     gl.useProgram(p);
     for(let [k,v] of Object.entries(uniforms)){
       if(!(k in loc))loc[k]=gl.getUniformLocation(p,k);
       let l=loc[k];if(l===null)continue;
       if(['grains','room','portrait','incoming','exposed','moving'].includes(k))gl.uniform1i(l,v);
       else if(typeof v==='number')gl.uniform1f(l,v);
       else if(v.length===2)gl.uniform2fv(l,v);
       else if(v.length===3)gl.uniform3fv(l,v);
       else if(v.length===9)gl.uniformMatrix3fv(l,false,v);
       else if(v.length===16)gl.uniformMatrix4fv(l,false,v);
     }
   };
 }
 const stage=program(vertex,fragment),sky=program(screenVertex,skyFragment),post=program(screenVertex,postFragment),specks=program(dustV,dustF),baton=program(batonV,batonF);
 const meshes=atelier(gl),painting=violinist(),empty=gl.createVertexArray();
 function bind(id,T){gl.activeTexture(gl.TEXTURE0+id);gl.bindTexture(gl.TEXTURE_2D,T);}
 function texture(id,img,noise=false,mips=false){
   let T=gl.createTexture();bind(id,T);
   if(noise)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,img);
   else if(img)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   for(let param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,noise?gl.REPEAT:gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   if(mips && img)gl.generateMipmap(gl.TEXTURE_2D);
   return T;
 }
 let rolls=rand(19514),grains=texture(0,Uint8Array.from({length:256*256*4},()=>rolls()*256),true,true);
 let room=texture(1,atelierLight(),false,true),cameo=texture(2,painting(0)),blank=texture(3,Uint8Array.from({length:256*256*4},()=>0),true);
 let dust=gl.createVertexArray(),N=1100;
 gl.bindVertexArray(dust);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 let motes=new Float32Array(N*4);
 for(let j=0;j<N;j++){let a=(rolls()-.5)*22,b=(rolls()-.5)*14; motes.set([a,b,-3.7+7.6*rolls(),rolls()*66],j*4);}
 gl.bufferData(gl.ARRAY_BUFFER,motes,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);gl.bindVertexArray(null);
 let width=0,height=0,targets=[];
 function resize(w,h){
   if(w===width&&h===height)return;
   width=canvas.width=w;height=canvas.height=h;
   for(let a of targets){gl.deleteTexture(a.T);gl.deleteFramebuffer(a.F);gl.deleteRenderbuffer(a.D)}
   targets=[0,1].map(i=>{
     let T=texture(4+i,null,false,!i),F=gl.createFramebuffer(),D=gl.createRenderbuffer();
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
     gl.bindFramebuffer(gl.FRAMEBUFFER,F);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T,0);
     gl.bindRenderbuffer(gl.RENDERBUFFER,D);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
     gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,D);
     if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Depth buffer unavailable');
     return {T,F,D};
   });
   gl.viewport(0,0,w,h);
 }
 function draw(t,route=HOME,quality=0,quiet=false){
   let cam=camera(t,route,quiet);
   let pulse=typeof performanceAt==='function'?performanceAt(t,route):{vol:.7,bow:1.3*sin(3.4*t),wind:.002+sin(8*t)*.002};
   if(cam.id===0||cam.inner?.id===0||len(sub(cam.F,place(0,t).P))<4.5){
      bind(2,cameo);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,painting(t));
   }
   let size=[width,height],lens=[2.59*height/width,2.59];
   function drawView(c,index){
      let fwd=unit(sub(c.F,c.eye)),east=unit(cross(fwd,[sin(c.bank),cos(c.bank),0])),north=unit(cross(east,fwd)),viewAxis=basis(east,north,fwd);
      let focus=len(sub(c.eye,c.F)),base={time:t,focus,eye:c.eye,viewAxis,lens,vol:pulse.vol};
      bind(3,index?blank:targets[1].T);
      gl.bindFramebuffer(gl.FRAMEBUFFER,targets[index].F);
      gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.bindVertexArray(empty);
      let shift=[clamp(.21*fwd[0]+.017*c.F[0],-.23,.23),clamp(-.21*fwd[1]-.016*c.F[1],-.22,.22)];
      sky({room:1,displacement:shift,bank:c.bank,vol:pulse.vol});
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);
      stage({...base,grains:0,room:1,portrait:2,incoming:3,iris:c.iris,targetSize:size});
      let loaded=[];
      for(let id=0;id<5;id++){
        let a=place(id,t),delta=sub(a.P,c.eye),z=dot(delta,fwd);
        if(id!==c.id && (focus<1.12 || (z<-3.9 || abs(dot(delta,north))>z/lens[1]+3.97*a.size||abs(dot(delta,east))>z/lens[0]+4.12*a.size)))continue;
        loaded.push(id);
        stage({model:a.M,origin:a.P,seat:id});
        for(let m of meshes){
          if((['cameo','wind'].includes(m.role))!==(id===0))continue;
          if(m.role==='endpin'&&id!==4||m.role==='flower'&&id!==m.sign)continue;
          let spin=v=>v,offset=zero;
          if(m.role==='bow'){
            let drive=.66*pulse.bow+.65*sin(t*2.55+1.22*id);
            let angle=-.057+.056*sin(t*2.52+id*.71);
            spin=v=>xrot(zrot(v,.015*sin(1.6*t+id)),angle);
            offset=add([-.129+.019*cos(t*2.1+id),0,.544],spin([0,drive,0]));
          }else if(m.role==='cameo'){
             let lift=(1-c.iris)*pulse.wind;
             spin=v=>xrot(v,-lift);
             offset=sub([0,.176,.135],spin([0,.176,.135]));
          }
          stage({turn:basis(spin([1,0,0]),spin([0,1,0]),spin([0,0,1])),offset});
          gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);
        }
      }
      let lead=place(c.id,t);
      gl.bindVertexArray(dust);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
      specks({...base,model:lead.M,origin:lead.P,scale:height,emission:0});
      gl.drawArrays(gl.POINTS,0,N);
      if(c.id!==0){specks({emission:.36+.64*pulse.vol});gl.drawArrays(gl.POINTS,0,96)}
      if(c.pass){
        baton({...base,scale:height,transfer:c.pass.x,fromPoint:c.pass.left,toPoint:c.pass.right,bend:c.pass.arc});
        gl.drawArrays(gl.POINTS,0,320);
      }
      gl.depthMask(true);gl.disable(gl.BLEND);
   }
   if(cam.inner)drawView(cam.inner,1);
   drawView(cam,0);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(empty);gl.disable(gl.DEPTH_TEST);
   bind(4,targets[0].T);gl.generateMipmap(gl.TEXTURE_2D);post({exposed:4,size,time:t,quality});
   gl.drawArrays(gl.TRIANGLES,0,3);
 }
 return {resize,draw,gl,triangles:meshes.reduce((n,m)=>n+m.count/3,0)};
}
