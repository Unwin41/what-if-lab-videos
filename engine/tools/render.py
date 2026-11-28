# usage: python3 render.py PAGE START END NAME [PORT]  -> NAME.mp4 (frames START..END at 30 fps, 1080x1920)
# Run two processes in parallel (split the timeline in half) and concat with ffmpeg -f concat -c copy.
import sys,base64,subprocess,os
from playwright.sync_api import sync_playwright
page,a,e,name=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4];port=sys.argv[5] if len(sys.argv)>5 else '8767'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1080,'height':1920});pg.on('pageerror',lambda x:print('ERR',x,flush=True))
    pg.goto(f'http://127.0.0.1:{port}/{page}');pg.wait_for_function('window.ready',timeout=60000);pg.evaluate('window.ready');pg.wait_for_timeout(300)
    tmp=name+'.tmp.mp4'
    ff=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r','30',tmp],stdin=subprocess.PIPE)
    N0,N1=round(a*30),round(e*30)
    for n in range(N0,N1):
        d=pg.evaluate(f"(drawFrame({n/30}),document.getElementById('out').toDataURL('image/jpeg',0.93))")
        ff.stdin.write(base64.b64decode(d[23:]))
        if (n-N0)%60==0: print(name,n,flush=True)
    ff.stdin.close()
    if ff.wait()==0: os.rename(tmp,name+'.mp4')
    b.close()
