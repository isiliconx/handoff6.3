from pathlib import Path
import subprocess,numpy as np,json,sys
movie=sys.argv[1] if len(sys.argv)>1 else 'dist/The-Handoff.mp4'
probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',movie]))
v=next(x for x in probe['streams'] if x['codec_type']=='video')
assert int(v['width'])==1920 and int(v['height'])==1080 and v['r_frame_rate']=='24/1'
def run(args):
 return subprocess.check_output(['ffmpeg','-threads','3','-nostdin','-loglevel','error','-xerror','-i',movie,*args])
raw=run(['-vf','scale=144:81:flags=area,format=gray','-f','rawvideo','-'])
frames=np.frombuffer(raw,np.uint8).reshape(-1,81,144).astype('float32')
assert len(frames)==1800
lum=frames.mean((1,2));d=np.abs(np.diff(frames,axis=0)).mean((1,2))
peaks=np.argsort(d)[-14:][::-1].tolist()
m={'frames':len(frames),'minMean':float(lum.min()),'maxMean':float(lum.max()),'minDelta':float(d.min()),'medianDelta':float(np.median(d)),'hardestMovements':[(j+1,(j+1)/24,float(d[j])) for j in peaks],'identicalNeighbors':int((d==0).sum())}
if any(x['codec_type']=='audio' for x in probe['streams']):
 raw=run(['-vn','-ar','48000','-ac','2','-f','f32le','-'])
 a=np.frombuffer(raw,np.float32).reshape(-1,2)
 assert len(a)>=3600000
 a=a[:3600000]
 r=np.sqrt(np.mean(a.reshape(300,12000,2)**2,(1,2)))
 m.update(decodedAudioSamplesPerChannel=len(a),audioPeak=float(abs(a).max()),lowestBodyQuarterSecond=float(r[:291].min()),lastQuarterSecond=float(r[-1]),stereoCorrelation=float(np.corrcoef(a.T)[1,0]))
print(json.dumps(m,indent=1))
Path('proof/motion.json').write_text(json.dumps(m,indent=1))
assert m['minMean']>7 and m['identicalNeighbors']==0
run(['-vf','fps=3,scale=236:132:flags=area,tile=6x7','-q:v','2','-y','proof/time-%d.jpg'])

