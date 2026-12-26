import sys,time
from playwright.sync_api import sync_playwright
# shot.py out w h [js camera]
out,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);js=sys.argv[4:] or ["V.cam.position.set(0,V.CY,50.5);V.cam.lookAt(0,V.CY+1.9,36.5)"]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':w,'height':h});g.on('console',lambda m:print('C',m.text[:1500]) if m.type in('error','warning') else None);g.on('pageerror',lambda e:print('E',str(e)[:900]))
    t=time.time();g.goto('file:///home/claude/valley/valley.html?film=1');g.wait_for_function('window.READY',timeout=170000);print('load',round(time.time()-t,1))
    g.evaluate(f'V.resize({w},{h})')
    for i,j in enumerate(js):
        t=time.time();g.evaluate(f"()=>{{{j};V.draw(3);V.R.getContext().finish()}}");g.screenshot(path=out.replace('.',f'{i}.'),type='jpeg',quality=90);print('frame',round(time.time()-t,1))
    b.close()
