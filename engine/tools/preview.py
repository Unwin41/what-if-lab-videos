# usage: python3 preview.py PAGE t1 t2 ... [--port 8767] -> s_<t>.jpg stills + contact.jpg; LOOK at them before any full render
import sys,base64
from playwright.sync_api import sync_playwright
args=sys.argv[1:];port='8767'
if '--port' in args: i=args.index('--port');port=args[i+1];args=args[:i]+args[i+2:]
page,ts=args[0],args[1:]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1080,'height':1920});pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto(f'http://127.0.0.1:{port}/{page}');pg.wait_for_function('window.ready',timeout=60000);pg.evaluate('window.ready');pg.wait_for_timeout(300)
    files=[]
    for t in ts:
        d=pg.evaluate(f"(drawFrame({t}),document.getElementById('out').toDataURL('image/jpeg',0.9))")
        fn=f's_{float(t):05.1f}.jpg';open(fn,'wb').write(base64.b64decode(d[23:]));files.append(fn)
    b.close()
from PIL import Image
n=len(files);cols=min(6,n);rows=(n+cols-1)//cols;o=Image.new('RGB',(cols*300,rows*533))
for i,f in enumerate(files):o.paste(Image.open(f).resize((300,533)),((i%cols)*300,(i//cols)*533))
o.save('contact.jpg',quality=88);print('contact.jpg')
