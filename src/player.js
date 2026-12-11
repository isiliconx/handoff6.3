const by=id=>document.getElementById(id);
const B=by('app'),film=by('film'),veil=by('veil'),scrub=by('scrub'),next=by('next');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let light=null,quiet=motion.matches,live=false,ended=false,ready=true,muted=false;
let route=HOME,position=0,hold=0,ctx=null,master=null,bus=null,nodes=new Set(),anchor=0,beat=0,generate=null;
let change=null,track=-1,epoch=0,lags=0,pendingStart=false,drag=false,resumeAfter=false,updateIdle=null;
let scale=1,last=0,low=0,high=0,fence=null,frames=0,software=false;
const glyph=(x,on=true)=>by(x).toggleAttribute('hidden',!on);
function fail(e){
  by('alert').textContent=e.message||String(e);
  glyph('alert');glyph('status',false);
}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function timeNow(){return live?clamp(ctx.currentTime-anchor,0,75):position}
const buttons=NAMES.map((name,i)=>{
 let button=document.createElement('button');
 button.type='button';button.className='seat';button.title='Pass to '+name+' ('+(i+1)+')';button.setAttribute('aria-label',name);
 let key=document.createElement('kbd');key.textContent=i+1;key.setAttribute('aria-hidden','true');
 button.append(key,document.createTextNode(name));button.onclick=()=>select(i);by('players').appendChild(button);return button;
});
function marks(){
 by('marks').replaceChildren();
 for(let [u,id] of route.slice(1)){
   let m=document.createElement('i');m.style.left=(u/1.2)+'%';m.title=clock(u*second)+' · '+NAMES[id];by('marks').appendChild(m);
 }
 track=-1;
}
function show(time,force=false){
  let j=cue(time,route),who=route[j][1];
  if(!drag)scrub.value=time;
  scrub.setAttribute('aria-valuetext',clock(time)+' of 1:15');
  by('played').style.width=(time*100/75)+'%';
  let v=clock(time);
  if(by('clock').firstChild.nodeValue!==v+' ')by('clock').firstChild.nodeValue=v+' ';
  if(force||track!==j){
    track=j;
    Array.from(by('marks').children).forEach((el,i)=>el.classList.toggle('past',i<j));
    for(let i=0;i<5;i++){
      buttons[i].setAttribute('aria-pressed',String(who===i));
      buttons[i].classList.toggle('queued',!!change&&change.seat===i&&time<change.start*second);
    }
    glyph('triangle',!live);glyph('pause',live);by('play').setAttribute('aria-label',live?'Pause':ended?'Replay':'Play');
    glyph('veil',ready||ended);
    by('go').querySelector('span').textContent=ended?'Replay':'Play film';
    by('sub').textContent=ended?'Replay this take or choose a new lead.':'Madrigal in D, for clarinet & string quartet';
  }
  if(change&&time>=change.start*second){change=null;buttons.forEach(b=>b.classList.remove('queued'))}
  let msg=ready?'Choose a player for the next phrase.':ended?'Select a player to begin again.':
    change?'Next: '+NAMES[change.seat]+' at '+clock(change.start*second):
    time>70.74?'Final cadence':!live?'Choose a lead, then press play.':'Now: '+NAMES[who];
  if(next.textContent!==msg)next.textContent=msg;
}
function sizing(){
 if(!light)return;
 let w=film.getBoundingClientRect().width*(window.devicePixelRatio||1);
 if(!w)w=1280;
 w=16*Math.round(clamp(w*scale,live?480:768,live?(software?896:1536):1920)/16);
 light.resize(w,w*9/16);
}
function paint(instant=false){
 if(!light)return;
 let t=timeNow(),g=light.gl;
 show(t,instant);
 if(g&&fence){
   let wait=g.clientWaitSync(fence,0,0);
   if(live&&!instant&&wait===g.TIMEOUT_EXPIRED)return false;
   g.deleteSync(fence);fence=null;
 }
 light.draw(t,route,(!live||instant)?1:0,quiet);frames++;
 if(g&&live){fence=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush()}
 return true;
}
function stopSources(){
 let old=bus;if(old&&ctx){
   let now=ctx.currentTime;
   old.gain.cancelScheduledValues(now);old.gain.setValueAtTime(old.gain.value,now);old.gain.linearRampToValueAtTime(0,now+.017);
   for(let node of nodes)try{node.stop(now+.019)}catch{}
   nodes.clear();setTimeout(()=>old.disconnect(),100);
 }
 bus=null;
}
function fill(){
 if(!live)return;
 let t=timeNow();
 while(beat<120&&beat<t/second+1.73){
   let data=generate(beat,route),buf=ctx.createBuffer(2,QUARTER,SR);
   buf.copyToChannel(data[0],0);buf.copyToChannel(data[1],1);
   let node=ctx.createBufferSource();node.buffer=buf;node.connect(bus);
   let at=anchor+beat*second;
   if(at+second>ctx.currentTime){
     if(at<ctx.currentTime&&at>=anchor+hold+.001)lags++;
     let from=max(0,hold-beat*second,ctx.currentTime-at);
     if(from<second)node.start(at+from,from);
     nodes.add(node);node.onended=()=>{nodes.delete(node);node.disconnect()};
   }else lags++;
   beat++;
 }
}
function tick(ts,token){
 if(!live||token!==epoch)return;
 if(timeNow()>=75){pause(true);return;}
 let dt=ts-last;
 if(last&&dt>0&&!software){
    low=dt>45?low+1:0;high=dt<21?high+1:0;
    if(low>=4&&scale>.42){scale*=.78;low=0;sizing()}
    if(high>=122&&scale<.98){scale=min(1,scale*1.13);high=0;sizing()}
 }
 if(paint())last=ts;requestAnimationFrame(t=>tick(t,token));
}
function begin(){
 let start=clamp(position,0,74.999);hold=start;
 generate=ensemble();beat=Math.floor(start/second);
 // Warm up enough of the room to keep seeks in the middle of a slur natural.
 for(let b=max(0,beat-3);b<beat;b++)generate(b,route);
 bus=ctx.createGain();bus.gain.value=0;bus.connect(master);
 anchor=ctx.currentTime+.105-start;bus.gain.setValueAtTime(0,anchor+start);bus.gain.linearRampToValueAtTime(1,anchor+start+.025);
 live=true;ready=false;ended=false;last=0;sizing();
 fill();show(start,true);const token=epoch;requestAnimationFrame(t=>tick(t,token));
}
async function play(){
 if(live||pendingStart)return;
 if(!light)return;
 let token=++epoch;pendingStart=true;
 try{
   if(!ctx){
     ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive',sampleRate:SR});
     master=ctx.createGain();master.gain.value=muted?0:1;master.connect(ctx.destination);
   }
   if(ctx.state!=='running')await ctx.resume();
   if(token!==epoch)return;
   if(ended||position>=74.99){position=0;change=null}
   pendingStart=false;begin();wake();
 }catch(e){pendingStart=false;fail(e)}
}
function pause(done=false){
 epoch++;pendingStart=false;position=done?75:timeNow();live=false;ended=done;stopSources();
 if(done){change=null;track=-1}
 wake();sizing();paint(true);
}
function flip(){if(live)pause();else play()}
function seek(t,resume=live){
 if(live)pause();
 position=clamp(t,0,75);ended=position>=75;ready=false;change=null;paint(true);
 if(resume&&!ended)play();
}
function select(seat){
 let t=timeNow();
 if(ended||ready){
    let prefix=HOME.filter(([u,id],j)=>j>0);
    if(prefix[0][1]===seat)prefix.shift();
    route=[[0,seat],...prefix];position=0;change=null;marks();ready=false;ended=false;
    paint(true);play();return;
 }
 let pick=choose(route,t,seat);
 if(!pick){next.textContent='The cadence has begun. Replay to pass again.';return}
 route=pick.plan;
 change={start:pick.start,seat};marks();show(t,true);if(!live)paint(true);
}
function restart(){
 if(live)pause();route=HOME;change=null;marks();position=0;ready=false;ended=false;play();
}
function still(v){
 quiet=v;by('toggle').setAttribute('aria-pressed',String(v));if(!live)paint(true);
}
function sound(){
 muted=!muted;glyph('waves',!muted);glyph('slash',muted);
 by('sound').setAttribute('aria-label',muted?'Unmute':'Mute');
 if(master)master.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.012);
}
function wake(){
 B.classList.remove('idle');clearTimeout(updateIdle);
 if(live&&B.classList.contains('focus')){
   updateIdle=setTimeout(()=>{if(!live)return;
     if(document.activeElement?.matches?.('button:not(:focus-visible)'))document.activeElement.blur();
     B.classList.add('idle');
   },2950);
 }
}
function screenState(v){
 B.classList.toggle('focus',v);by('full').setAttribute('aria-label',v?'Leave full screen':'Fill screen');
 by('frame').setAttribute('d',v?'M9 3V9H3M21 9H15V3M15 21V15H21M3 15H9V21':'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15');
 requestAnimationFrame(()=>{sizing();if(!live)paint(true)});wake();
}
function full(){
 let v=!B.classList.contains('focus');
 screenState(v);
 if(v&&B.requestFullscreen)B.requestFullscreen().catch(()=>{});
 else if(!v&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
}
document.addEventListener('fullscreenchange',()=>screenState(!!document.fullscreenElement));
by('play').onclick=flip;by('go').onclick=play;by('reset').onclick=restart;
by('toggle').onclick=()=>still(!quiet);by('sound').onclick=sound;by('full').onclick=full;
film.onclick=()=>{if(B.classList.contains('idle')){wake();return}flip()};
scrub.addEventListener('input',()=>{
 if(!drag){drag=true;resumeAfter=live;if(live)pause()}
 position=+scrub.value;ready=false;ended=position>=75;change=null;paint(true);
});
function finishDrag(){
 if(!drag)return;drag=false;let go=resumeAfter;resumeAfter=false;seek(+scrub.value,go);
}
scrub.onchange=finishDrag;scrub.onblur=finishDrag;
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 wake();
 if(e.key===' '&&(!e.target.matches('button:focus-visible')||e.target.id==='play')){e.preventDefault();flip()}
 else if(e.key>='1'&&e.key<='5'&&e.key.length===1)select(+e.key-1);
 else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(timeNow()+(e.key==='ArrowRight'?5:-5))}
 else if(e.key.toLowerCase()==='c')still(!quiet);
 else if(e.key.toLowerCase()==='m')sound();
 else if(e.key.toLowerCase()==='f')full();
 else if(e.key.toLowerCase()==='r')restart();
 else if(e.key==='Escape'&&B.classList.contains('focus'))screenState(false);
});
window.addEventListener('pointermove',wake,{passive:true});
window.addEventListener('resize',()=>{sizing();if(!live)paint(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live)pause()});
motion.addEventListener?.('change',e=>still(e.matches));
film.addEventListener('webglcontextlost',e=>{e.preventDefault();if(live)pause();fail(Error('The graphics context stopped. Reload the film to continue.'))});
setInterval(fill,62);
async function openStage(){
 try{
   const test=document.createElement('canvas').getContext('webgl2');
   const gpu=test?.getExtension('WEBGL_debug_renderer_info');
   const soft=!test||!!(gpu&&/swiftshader|llvmpipe|software/i.test(test.getParameter(gpu.UNMASKED_RENDERER_WEBGL)));
   const mode=new URLSearchParams(location.search).get('mode');
   software=mode==='canvas'||(mode!=='webgl'&&soft);
   test?.getExtension('WEBGL_lose_context')?.loseContext();
   light=software?await shadowTheatre(film):lantern(film);
   sizing();marks();still(quiet);glyph('status',false);show(0,true);
 }catch(e){fail(e);console.error(e)}
}
openStage();

