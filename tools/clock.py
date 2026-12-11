from proof import setup
from playwright.sync_api import sync_playwright
import json,time
from pathlib import Path
with sync_playwright() as pw:
 b,p=setup(pw,950,680)
 logs=[];errors=[];network=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('request',lambda req:network.append(req.url) if req.url.startswith('http') else None)
 p.evaluate('''()=>{
  window.tests={clock:[],exposures:[]};
  let draw=light.draw;
  light.draw=(t,r,q,s)=>{tests.exposures.push([t,r[cue(t,r)][1]]);return draw(t,r,q,s)};
  window.trace=setInterval(()=>{if(live)tests.clock.push([timeNow(),frames,lags,beat,route[cue(timeNow(),route)][1]])},200);
 }''')
 wall=time.time()
 p.locator('#go').click(force=True)
 p.wait_for_function('ended===true',timeout=175000)
 results=p.evaluate('''()=>{clearInterval(trace);return {...tests,position,ended,beat,frames,lags,ctx:ctx.state,errors:light.gl?.getError()??0,route,software,screen:[film.width,film.height]}}''')
 results.update(wall=time.time()-wall,pageErrors=errors,network=network)
 Path('proof/clock.json').write_text(json.dumps(results,indent=1))
 print({k:v for k,v in results.items() if k not in ['clock','exposures']})
 print('Leads observed',sorted(set(j for t,j in results['exposures'])),flush=True)
 assert results['beat']==120 and results['position']==75 and not errors and not network
 assert {j for t,j in results['exposures']}=={0,1,2,3,4}
 b.close()
