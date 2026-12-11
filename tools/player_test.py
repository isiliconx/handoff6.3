from proof import setup
from playwright.sync_api import sync_playwright
from pathlib import Path
import time,json
def snap(p,s):
 print('snap',s,flush=True);p.screenshot(timeout=20000,path='proof/'+s+'.png')
def state(p):
 return p.evaluate('''()=>({route,position:timeNow(),frames,software,live,ready,ended,quiet,muted,lags,beat,change,
  next:next.textContent,ctx:ctx?.state,err:by('alert').innerText,gl:light?.gl?.getError()??0,
  overflow:document.documentElement.scrollWidth>innerWidth,
  size:[film.width,film.height],rects:['field','film','dock','go','players'].map(x=>{let b=by(x).getBoundingClientRect();return [x,b.left,b.right,b.top,b.bottom].map(v=>typeof v==='number'?Math.round(v):v)})})''')
if __name__=='__main__':
 with sync_playwright() as pw:
  b,p=setup(pw,1366,850)
  print('opening',state(p),flush=True)
  snap(p,'opening')
  p.locator('#go').click()
  p.wait_for_function('live&&timeNow()>.42')
  p.locator('button[aria-label="Cello"]').click(force=True)
  print('queue',state(p),flush=True)
  p.wait_for_function('route[cue(timeNow(),route)][1]===4')
  print('got-switch',state(p),flush=True)
  p.evaluate('pause()')
  snap(p,'branch')
  print('on cello',state(p),flush=True)
  p.locator('#toggle').click(force=True)
  p.locator('#sound').click(force=True)
  p.evaluate('seek(62,false)')
  snap(p,'still')
  p.locator('#toggle').click(force=True)
  p.evaluate('seek(74.25,true)')
  p.wait_for_function('ended')
  print('ended',state(p),flush=True)
  p.locator('#go').click(force=True)
  p.wait_for_function('live&&timeNow()>.21')
  p.locator('#reset').click(force=True)
  p.wait_for_function('route===HOME&&live&&timeNow()>.1')
  print('restart',state(p),flush=True)
  b.close()
  b,p=setup(pw,390,844,True)
  print('portrait',state(p),flush=True);snap(p,'portrait')
  p.locator('button[aria-label="Viola"]').tap(force=True)
  p.wait_for_function('live&&timeNow()>.22')
  snap(p,'touch');print('touch',state(p),flush=True)
  p.evaluate('pause()')
  p.set_viewport_size({'width':844,'height':390})
  p.wait_for_timeout(200)
  snap(p,'landscape');print('landscape',state(p),flush=True)
  b.close()

