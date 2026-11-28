import numpy as np, wave
import sys
SR=44100
DUR=float(sys.argv[1]) if len(sys.argv)>1 and __name__=='__main__' else 60.0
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
def put(buf,x,t,g=1.0):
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


def save(name,x):
    x=np.clip(x,-1,1);y=(x*32767).astype(np.int16)
    with wave.open(name,'wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(y.tobytes())
def norm(x,peak=0.9): m=np.max(np.abs(x))+1e-9; return x/m*peak
# Usage: from sfx_lib import *; sfx=np.zeros(int(SR*DUR)); put(sfx,whoosh(0.4),t,0.35) ... save('sfx.wav',norm(np.tanh(sfx*0.9)))
