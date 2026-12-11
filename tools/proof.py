from playwright.sync_api import sync_playwright
from pathlib import Path
import os,shutil
import sys,time,base64
def setup(pw,w,h,mobile=False,trace=False):
 b=pw.chromium.launch(executable_path=os.getenv('HANDOFF_CHROME','/tmp/chromium' if Path('/tmp/chromium').exists() else shutil.which('chromium')),headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--no-sandbox','--disable-gpu-watchdog','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
 p=b.new_page(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile)
 p.set_default_timeout(30000)
 p.on("pageerror",lambda error:print('ERROR',error,flush=True))
 p.on("console",lambda m: print(m.type,m.text[:380],flush=True) if trace or m.type in ['error','warning'] else None)
 p.goto((Path('dist/The-Handoff.html').resolve()).as_uri()+os.getenv('HANDOFF_QUERY',''))
 p.wait_for_function('light!==null')
 return b,p
if __name__=='__main__':
 w=int(sys.argv[1]);t=time.time();h=w*9//16
 with sync_playwright() as pw:
  b,p=setup(pw,w,h)
  print(p.evaluate('([w,h])=>{light.resize(w,h);return [light.triangles,light.gl?.getError()??0]}',[w,h]))
  for s in sys.argv[2:]:
   x=time.time()
   r=p.evaluate('(s)=>{light.draw(s,HOME,1);return [light.gl?.getError()??0,document.querySelector("canvas").toDataURL("image/jpeg",.956)]}',float(s))
   Path('proof/'+s+'.jpg').write_bytes(base64.b64decode(r[1].split(',')[1]))
   print(s,round(time.time()-x,3),r[0],flush=True)
  print('total',time.time()-t)
  b.close()

