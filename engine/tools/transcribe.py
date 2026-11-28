# usage: python3 transcribe.py voice.mp3  -> words.json + chunks.json (word-level timing for captions)
import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
src=sys.argv[1]
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',src,'-ar','16000','-ac','1','-f','f32le','/tmp/_a.raw'],check=True)
a=np.fromfile('/tmp/_a.raw',dtype=np.float32)
m=WhisperModel("small.en",device="cpu",compute_type="int8")
segs,_=m.transcribe(a,word_timestamps=True)
W=[[w.word.strip(),round(w.start,2),round(w.end,2)] for s in segs for w in s.words]
json.dump(W,open('words.json','w'))
chunks=[];cur=[]
for i,w in enumerate(W):
    cur.append(w);nxt=W[i+1][0] if i+1<len(W) else ''
    if w[0][-1] in ',.?!…': chunks.append(cur);cur=[]
    elif len(cur)>=3 and not (len(cur)==3 and nxt and nxt[-1] in ',.?!…'): chunks.append(cur);cur=[]
if cur: chunks.append(cur)
json.dump(chunks,open('chunks.json','w'))
print(f'{len(W)} words, duration {len(a)/16000:.2f}s');print(' '.join(f"{w}@{s}" for w,s,e in W))
