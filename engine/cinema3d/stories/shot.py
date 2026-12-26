import sys,io
from PIL import Image
from playwright.sync_api import sync_playwright
ARGS=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']
def shots(page,js,out,W=540,H=960,cols=4,q=''):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS);pg=b.new_page(viewport={'width':W,'height':H})
        pg.on('pageerror',lambda e:print('E',e));pg.on('console',lambda m:print('C',m.text[:900]) if m.type=='error' else None)
        pg.goto(f'file:///home/claude/apexnova-media/engine/cinema3d/stories/{page}.html{q}');pg.wait_for_function('window.READY',timeout=90000);pg.evaluate(f'V.resize({W},{H})')
        im=[]
        for j in js:pg.evaluate(j);im.append(Image.open(io.BytesIO(pg.screenshot(type='png'))).convert('RGB'))
        r=-(-len(im)//cols);s=Image.new('RGB',(cols*W,r*H))
        for i,x in enumerate(im):s.paste(x,((i%cols)*W,(i//cols)*H))
        s.save(out,quality=92);b.close()
