import numpy as np, wave
import json
_S=json.load(open('segs.json'));SEGS=_S['segs']
def MAP(o):
    for a,b,n in SEGS:
        if a-0.05<=o<=b: return n+max(0,o-a)
    return None
SR=44100; DUR=_S['dur']
N=int(SR*DUR)
sfx=np.zeros(N); mus=np.zeros(N)
rng=np.random.default_rng(7)
def t_(d): return np.arange(int(SR*d))/SR
def env(n,a=0.005,r=0.2,shape=3):
    t=np.arange(n)/SR; e=np.minimum(1,t/max(a,1e-4))*np.exp(-t/max(r,1e-4)*shape/3); return e
def lp(x,c):  # one-pole lowpass, c in Hz
    a=np.exp(-2*np.pi*c/SR); y=np.zeros_like(x); s=0.0
    for i in range(len(x)): s=(1-a)*x[i]+a*s; y[i]=s
    return y
def lp_fast(x,c):
    # cheaper: moving average approx
    k=max(1,int(SR/c/2)); return np.convolve(x,np.ones(k)/k,mode='same')
def hp(x,c): return x-lp_fast(x,c)
def put_raw(buf,x,t,g=1.0):
    i=int(t*SR); j=min(len(buf),i+len(x));
    if 0<=i<len(buf): buf[i:j]+=x[:j-i]*g
def put(buf,x,t,g=1.0):
    if buf is sfx:
        t=MAP(t)
        if t is None: return
    i=int(t*SR); j=min(len(buf),i+len(x));
    if i<len(buf): buf[i:j]+=x[:j-i]*g
def noise(d): return rng.standard_normal(int(SR*d))
def sweep(f0,f1,d,kind='sin'):
    t=t_(d); f=np.geomspace(f0,f1,len(t)); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph) if kind=='sin' else np.sign(np.sin(ph))
# ---------- sound designs ----------
def whoosh(d=0.45,g=1):
    n=noise(d); t=t_(d); e=np.sin(np.pi*np.clip(t/d,0,1))**2
    # band sweep: mix of lowpassed noises with moving cutoff
    lo=lp_fast(n,600); hi=hp(n,1500)
    k=np.clip(t/d,0,1); x=(lo*(1-k)+hi*k*0.5)*e
    return x*g*0.9
def thud(g=1,f=55):
    d=0.6; t=t_(d); x=np.sin(2*np.pi*f*t*np.exp(-t*2))*np.exp(-t*7)+lp_fast(noise(d),300)*np.exp(-t*25)*0.6
    return x*g
def boom(g=1,d=2.5):
    t=t_(d); x=np.sin(2*np.pi*38*t)*np.exp(-t*1.6)+lp_fast(noise(d),180)*np.exp(-t*1.2)*1.2
    return x*g
def pop(g=1,f=700):
    d=0.12; t=t_(d); x=np.sin(2*np.pi*f*t*(1+t*6))*np.exp(-t*45)
    return x*g
def boing(g=1,f0=180,f1=520,d=0.35):
    t=t_(d); f=f0+(f1-f0)*(1-np.exp(-t*12)); vib=1+0.06*np.sin(2*np.pi*22*t)
    ph=2*np.pi*np.cumsum(f*vib)/SR; return np.sin(ph)*np.exp(-t*7)*g
def ding(g=1,f=1320):
    d=1.0; t=t_(d); x=(np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*f*2.01*t)+0.25*np.sin(2*np.pi*f*3.02*t))*np.exp(-t*4)
    return x*g*0.5
def ping(g=1):
    d=0.8; t=t_(d); x=(np.sin(2*np.pi*3200*t)+0.6*np.sin(2*np.pi*4870*t)+0.3*np.sin(2*np.pi*7100*t))*np.exp(-t*6)
    return x*g*0.4
def crack(g=1):
    d=0.35; n=noise(d); t=t_(d); x=hp(n,2500)*np.exp(-t*18)
    for k in range(5): put(x,hp(noise(0.03),3000)*0.8,rng.uniform(0,0.12))
    return x*g
def shatter(g=1):
    d=1.6; x=np.zeros(int(SR*d))
    x+=hp(noise(d),2000)*np.exp(-t_(d)*4)*0.6
    for k in range(40):
        f=rng.uniform(2500,7000); dd=rng.uniform(0.05,0.25); tt=t_(dd)
        put(x,np.sin(2*np.pi*f*tt)*np.exp(-tt*30)*rng.uniform(0.2,0.6),rng.uniform(0,0.9))
    return x*g
def poof(g=1):
    d=0.6; t=t_(d); return lp_fast(noise(d),1200)*np.minimum(1,t/0.02)*np.exp(-t*7)*g
def stretch(g=1,d=0.7,f0=90,f1=260):
    t=t_(d); f=np.geomspace(f0,f1,len(t)); ph=2*np.pi*np.cumsum(f)/SR
    saw=2*((ph/(2*np.pi))%1)-1; x=lp_fast(saw,900)*0.6+lp_fast(noise(d),800)*0.3
    e=np.minimum(1,t/0.05)*np.minimum(1,(d-t)/0.08); return x*e*g
def creak(g=1,d=1.4):
    t=t_(d); f=70+30*np.sin(2*np.pi*0.8*t); ph=2*np.pi*np.cumsum(f)/SR
    x=np.sign(np.sin(ph))*0.3; x=lp_fast(x,700); grit=(rng.random(len(t))<0.004)*1.0
    x+=lp_fast(grit,2000)*3; return x*np.sin(np.pi*t/d)*g
def rumble(g=1,d=3.0):
    t=t_(d); return lp_fast(noise(d),90)*3*np.sin(np.pi*np.clip(t/d,0,1))*g
def splash(g=1):
    d=2.4; t=t_(d); x=lp_fast(noise(d),2500)*np.exp(-t*1.8)*1.0+lp_fast(noise(d),250)*np.exp(-t*1.2)*1.5
    for k in range(60): put(x,hp(noise(0.05),1500)*0.3*np.exp(-t_(0.05)*40),rng.uniform(0.3,2.0))
    return x*g
def whistle(g=1,d=1.3):
    t=t_(d); f=np.linspace(1600,500,len(t)); ph=2*np.pi*np.cumsum(f)/SR; return np.sin(ph)*np.minimum(1,t/0.1)*g*0.35
def heart(g=1):
    d=0.25; t=t_(d); x=np.sin(2*np.pi*50*t)*np.exp(-t*22)+lp_fast(noise(d),120)*np.exp(-t*30)*0.5
    return x*g
def step(g=1):
    d=0.15; t=t_(d); return lp_fast(noise(d),400)*np.exp(-t*35)*g
def chime(f,g=1):
    d=1.2; t=t_(d); x=(np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*f*2*t)+0.15*np.sin(2*np.pi*f*3*t))*np.exp(-t*3.5); return x*g*0.45
def beep(g=1,f=2000):
    d=0.06; t=t_(d); return np.sin(2*np.pi*f*t)*np.minimum(1,(d-t)/0.01)*g*0.3
def tick(g=1):
    d=0.03; t=t_(d); return hp(noise(d),3000)*np.exp(-t*200)*g
def horn(g=1):
    d=0.8; t=t_(d); f=np.where(t<0.1,500+3000*t,800); ph=2*np.pi*np.cumsum(f)/SR; x=np.sign(np.sin(ph))*0.25; return lp_fast(x,2500)*np.minimum(1,t/0.02)*np.exp(-t*2)*g
def riser(d=2.0,g=1):
    t=t_(d); f=np.geomspace(200,1600,len(t)); ph=2*np.pi*np.cumsum(f)/SR; return (np.sin(ph)*0.3+hp(noise(d),2000)*0.4*(t/d))*(t/d)**2*g

# ---------- cue sheet ----------
CUTS=[1.75,4.6,7.0,9.1,10.3,11.55,14.1,16.45,18.9,20.2,21.8,24.0,26.55,30.4,32.55,34.3,37.85,42.2,46.75,49.4,51.1]
for c in CUTS: put(sfx,whoosh(0.4),c-0.2,0.35)
put_raw(sfx,boom(1.0,2.0),0.0,0.8);put_raw(sfx,rumble(0.8,1.0),0.0);put_raw(sfx,whoosh(0.4),0.72,0.4);put_raw(sfx,thud(0.6,60),0.9)
put(sfx,boing(0.9,160,420),2.5);put(sfx,pop(0.6,500),2.5)
put(sfx,boing(1.0,200,600),3.6);put(sfx,pop(0.7,650),3.6)
for t0 in [4.7,9.2,14.2,19.1,24.1,30.5,34.4,38.0]: put(sfx,thud(0.5,70),t0);put(sfx,ding(0.45),t0+0.02)
put(sfx,pop(0.6,900),7.65)
put(sfx,stretch(0.9,0.6,80,300),9.2);put(sfx,boing(0.7,120,300,0.4),9.75)
put(sfx,pop(0.6,800),10.38)
put(sfx,stretch(0.6,0.25,200,420),11.55);put(sfx,ping(1.0),11.8)
put(sfx,crack(0.9),12.32);put(sfx,thud(0.5,90),12.32)
put(sfx,poof(0.9),12.6);put(sfx,boing(0.4,300,200,0.3),12.65)
for k in range(9): put(sfx,step(0.5),14.25+k*0.523)
put(sfx,whoosh(0.5,1),16.4,0.5)
for k in range(5): put(sfx,step(0.45),16.6+k*0.523)
put(sfx,whistle(0.5,0.25),18.9);put(sfx,thud(1.2,45),19.2);put(sfx,boom(0.5,1.2),19.2)
for k in range(9): put(sfx,beep(1,1800),19.3+k*0.1)
put(sfx,beep(1.2,2400),20.15);put(sfx,beep(1.2,2400),20.3)
put(sfx,stretch(0.5,0.6,60,90),22.0);put(sfx,thud(1.0,60),22.8)
put(sfx,whistle(0.3,0.5),24.7);put(sfx,thud(1.1,50),25.25);put(sfx,ping(0.3),25.3)
bt=26.7
while bt<30.4:
    rate=lerp=1.2+ (bt-26.7)/3.7*2.2
    put(sfx,heart(1.1),bt);put(sfx,heart(0.7),bt+0.12); bt+=1/rate
put(sfx,creak(0.9,1.5),30.5);put(sfx,rumble(0.8,2.0),30.5);put(sfx,thud(0.6,80),31.6);put(sfx,crack(0.5),31.3)
put(sfx,shatter(0.9),32.65);put(sfx,boom(0.8,1.6),32.65)
put(sfx,whistle(0.8,1.3),34.55);put(sfx,splash(1.1),35.85);put(sfx,boom(0.8,2.0),35.85)
put(sfx,rumble(1.0,4.0),37.9);put(sfx,boom(0.9,2.2),39.9)
for k in range(40): put(sfx,tick(0.6),42.25+k*0.05)
put(sfx,riser(2.0,0.7),42.25);put(sfx,ding(0.7,1760),44.3);put(sfx,boom(1.1,3.0),44.4);put(sfx,rumble(0.9,2.3),44.4)
put(sfx,chime(2093,0.3),46.9)
notes=[523.25,587.33,659.25,783.99,880.0,1046.5,1174.66]
for k,f in enumerate(notes): put(sfx,chime(f,0.8),49.45+k*0.2);put(sfx,pop(0.35,600+k*120),49.45+k*0.2)
put(sfx,whoosh(0.6,1),49.5,0.6)
put(sfx,horn(0.7),51.15);put(sfx,pop(0.8,1200),51.12)
for k,f in enumerate([1046.5,1318.5,1568.0]): put(sfx,chime(f,0.6),51.25+k*0.12)
# ticking clock bed
tt=MAP(4.7)
while tt<MAP(42.2):
    put_raw(sfx,tick(0.18 if int(tt*2)%2==0 else 0.12),tt); tt+=0.5

# keyword hits (new timeline)
_CH=json.load(open('chunks_v4.json'))
_K={'PLUM','GRAPEFRUIT','JEANS','YOU','FRIDGE','HEART','BEDROOM','OLYMPIC','POOL','PYRAMID','EARTH'}
for ch in _CH:
    for w in ch:
        k=''.join(c for c in w[0].upper() if c.isalnum())
        if k in _K: put_raw(sfx,pop(0.55,1100),w[1]);put_raw(sfx,thud(0.25,90),w[1])
# ---------- music bed (soft pad + pulse) ----------
bpm=100; beat=60/bpm
chords=[[220.0,261.63,329.63],[174.61,220.0,261.63],[130.81,196.0,261.63],[196.0,246.94,293.66]]
t=0.0;ci=0
while t<DUR:
    ch=chords[ci%4]; d=beat*4; tt_=t_(d)
    x=sum(np.sin(2*np.pi*f*tt_)+0.3*np.sin(2*np.pi*f*2.003*tt_) for f in ch)
    e=np.minimum(1,tt_/0.4)*np.minimum(1,(d-tt_)/0.4)
    put(mus,x*e*0.12,t);
    # bass pulse on beats
    for b in range(4):
        bd=0.25;bt_=t_(bd);put(mus,np.sin(2*np.pi*ch[0]/2*bt_)*np.exp(-bt_*10)*0.35,t+b*beat)
    t+=d;ci+=1
# kick from 30s builds tension
k_t=MAP(30.4)
while k_t<DUR:
    kd=0.3;kt=t_(kd);put(mus,np.sin(2*np.pi*60*kt*np.exp(-kt*8))*np.exp(-kt*9)*0.5,k_t);k_t+=beat
fade=np.ones(N);fade[-int(0.3*SR):]=np.linspace(1,0,int(0.3*SR));mus*=fade
fi=np.minimum(1,np.arange(N)/(SR*1.5));mus*=fi
def norm(x,peak): m=np.max(np.abs(x))+1e-9; return x/m*peak
sfx=np.tanh(sfx*0.9)
def save(name,x):
    x=np.clip(x,-1,1);y=(x*32767).astype(np.int16)
    with wave.open(name,'wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(y.tobytes())
save('sfx_v4.wav',norm(sfx,0.9));save('music_v4.wav',norm(mus,0.9))
print('ok')
