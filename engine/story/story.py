"""Story reel engine. Usage: python3 story.py CONCEPT out.mp4 [preview seconds ...]
Concepts: push battery street night shop"""
import sys, json, os, io, base64, wave, subprocess, numpy as np
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ASSETS=os.path.dirname(HERE)+'/assets/'
W,H,FPS=1080,1920,30
C={
 'push':dict(photo='p2_cut.png',state='confusing',key='DEMO',
   caps=[[0.3,2.5,'when you pull a door'],[2.5,4.3,'that says <b>PUSH</b>,'],[4.3,5.6,"it's not actually the door"],[5.6,7.0,'that embarrasses you']],
   pivot=['WHAT','REALLY','LOSES YOU','CUSTOMERS','IS A','CONFUSING SITE'],hl=[5],
   bcaps=[[0.2,2.6,"confusing site?<br>they won't try twice"],[2.8,5.6,'a clear site gets the <b>call</b>']],
   sfx=[('thud',1.3),('thud',2.1),('thud',2.9),('pop',3.8),('pop',4.5),('pop',5.0),('whoosh',6.2),('ding',6.7)]),
 'battery':dict(photo='p4_cut.png',state='slow',key='DEMO',
   caps=[[0.3,2.4,'when your phone hits 1%,'],[2.4,4.3,"it's not actually the battery"],[4.3,7.0,'that stresses you out']],
   pivot=['WHAT','REALLY','LOSES YOU','CUSTOMERS','IS A','SLOW WEBSITE'],hl=[5],
   bcaps=[[0.2,2.6,"3 seconds to load<br>and they're gone"],[2.8,5.6,'a <b>fast site</b> keeps them']],
   sfx=[('beep',1.0),('beep',2.2),('beep',3.0),('beep',3.5),('beep',3.9),('buzz',4.3),('fail',5.6)]),
 'street':dict(photo='p5_cut.png',state='lost',key='DEMO',
   caps=[[0.3,2.5,'when you walk down a dark street,'],[2.5,4.4,'you walk toward the light.'],[4.4,5.7,"it's not that they don't want you,"],[5.7,7.0,'they just <b>can\'t find you</b>']],
   pivot=['IF','GOOGLE','CAN\'T','FIND YOU','CUSTOMERS','CAN\'T EITHER'],hl=[5],
   bcaps=[[0.2,2.6,"can't find you online?<br>they'll find someone else"],[2.8,5.6,'get <b>found</b> first']],
   sfx=[('whoosh',0.1),('pop',2.5),('low',4.4),('ding',6.0)]),
 'night':dict(photo='p3_cut.png',state='notif',key='DEMO',
   caps=[[0.3,2.8,"at 3am you're asleep."],[2.8,4.8,"their website isn't."],[4.8,7.0,"it's still <b>booking customers</b>"]],
   pivot=['YOUR','WEBSITE','SHOULD WORK','WHILE','YOU SLEEP'],hl=[4],label='THE FIX',
   bcaps=[[0.2,2.6,"no website,<br>no leads while you sleep"],[2.8,5.6,'a site that <b>works nights</b>']],
   sfx=[('low',0.8),('buzz',2.0),('ding',2.05),('buzz',3.2),('ding',3.25),('buzz',4.4),('ding',4.45),('pop',5.0)]),
 'shop':dict(photo='p1_cut.png',state='old',key='DEMO',
   caps=[[0.3,2.4,'when a shop looks abandoned,'],[2.4,4.2,"you don't walk in."],[4.2,5.8,"you never find out"],[5.8,7.0,'how <b>good</b> it is']],
   pivot=['YOUR','WEBSITE','IS YOUR','SHOP FRONT','MAKE IT','LOOK OPEN'],hl=[5],label='REMEMBER THIS',
   bcaps=[[0.2,2.6,"an outdated site<br>makes people bounce"],[2.8,5.6,'a modern site <b>earns trust</b>']],
   sfx=[('whoosh',0.2),('pop',1.5),('fail',2.3),('pop',3.1),('low',4.2)]),
}
cid=sys.argv[1]; OUT=sys.argv[2]; PREV=[float(x) for x in sys.argv[3:]]
SP=dict(C[cid]); SP['id']=cid
n=len(SP['pivot']); PIV=0.55*n+0.7; T_PIV=7.0; T_BIZ=T_PIV+PIV; T_CTA=T_BIZ+5.6; DUR=T_CTA+5.8; NF=int(DUR*FPS)
# sticker
def sticker(path,hgt=900,stroke=16):
    im=Image.open(path).convert('RGBA'); im=im.crop(im.getbbox()); r=hgt/im.height; im=im.resize((int(im.width*r),hgt),Image.LANCZOS)
    pad=stroke+6; c=Image.new('RGBA',(im.width+2*pad,im.height+2*pad),(0,0,0,0)); c.paste(im,(pad,pad))
    al=c.split()[3].filter(ImageFilter.MaxFilter(stroke*2+1)); out=Image.new('RGBA',c.size,(0,0,0,0))
    st=Image.new('RGBA',c.size,(238,243,246,255)); out.paste(st,(0,0),al); out.alpha_composite(c)
    return out
stk=sticker(ASSETS+SP['photo']); b=io.BytesIO(); stk.save(b,'PNG'); STK='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(); STK_R=stk.height/stk.width
html=f"""<html><head><meta charset="utf-8"><style>
@font-face{{font-family:Anton;src:url(file://{ASSETS}anton.woff)}}
@font-face{{font-family:InterK;src:url(file:///usr/share/fonts/opentype/inter/Inter-Black.otf)}}
@font-face{{font-family:InterB;src:url(file:///usr/share/fonts/opentype/inter/Inter-Bold.otf)}}
html,body{{margin:0;background:#001820;width:1080px;height:1920px;overflow:hidden}}
#stage{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
#cap{{position:absolute;left:0;top:1440px;width:1080px;box-sizing:border-box;padding:0 70px;text-align:center;font-family:InterK;font-size:76px;line-height:1.12;color:#fff;text-shadow:0 4px 0 rgba(0,0,0,.55),0 0 26px rgba(0,0,0,.7);transform-origin:50% 50%;opacity:0}}
#cap b{{color:#e7fd2e}}
</style></head><body><div id="stage"></div><div id="cap"></div><script>
const SP={json.dumps(SP)};const T_PIV={T_PIV},T_BIZ={T_BIZ},T_CTA={T_CTA};const STICKER="{STK}";const STK_R={STK_R};
{open(HERE+'/core.js').read()}
{open(HERE+'/scenes.js').read()}
</script></body></html>"""
HP=f'/tmp/story_{cid}.html'; open(HP,'w').write(html)
# ---------- audio ----------
def audio(path):
    sr=44100; n_=int(DUR*sr)+sr; out=np.zeros(n_,np.float32); rng=np.random.default_rng(5)
    def add(s,t0,g=1.0):
        a=int(t0*sr); s=s[:max(0,n_-a)]; out[a:a+len(s)]+=s*g
    def tone(f0,f1,d,decay=18):
        x=np.arange(int(d*sr))/sr; f=f0+(f1-f0)*x/d; return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-x*decay)
    def noise(d,decay=30): x=np.arange(int(d*sr))/sr; return rng.standard_normal(len(x)).astype(np.float32)*np.exp(-x*decay)
    # ambient pad under story
    x=np.arange(int(T_PIV*sr))/sr; add((np.sin(2*np.pi*110*x)+0.6*np.sin(2*np.pi*165*x))*0.05*np.minimum(1,x/0.8),0,1)
    bpm=104; beat=60/bpm
    for b in range(int((DUR-T_PIV)/beat)+1):
        t0=T_PIV+b*beat
        add(tone(125,45,0.22,14),t0,0.6); add(noise(0.05,70),t0+beat/2,0.08)
        if b%2==1: add(noise(0.12,28),t0,0.11)
    notes=[220,262,330,392,330,262]
    for b in range(int((DUR-T_PIV)/(beat/2))):
        add(tone(notes[b%6]*2,notes[b%6]*2,0.25,9)*0.5,T_PIV+b*beat/2,0.05)
    def sfx(kind,t0):
        if kind=='thud': add(tone(140,50,0.25,14),t0,0.9); add(noise(0.08,60),t0,0.3)
        elif kind=='pop': add(tone(420,900,0.1,30),t0,0.45)
        elif kind=='ding': add(tone(1318,1318,0.5,7)+0.5*tone(1975,1975,0.5,9),t0,0.3)
        elif kind=='whoosh':
            m=int(0.45*sr); w=noise(0.45,4)*np.sin(np.pi*np.arange(m)/m); add(w,t0,0.3)
        elif kind=='fail': add(tone(500,120,0.6,4),t0,0.45)
        elif kind=='beep': add(tone(1000,1000,0.12,10),t0,0.35)
        elif kind=='buzz': add(tone(90,90,0.25,3)*np.sign(np.sin(np.arange(int(0.25*sr))*0.02)),t0,0.25)
        elif kind=='low': add(tone(80,60,0.5,5),t0,0.5)
        elif kind=='tick': add(tone(700,500,0.07,40),t0,0.3)
        elif kind=='hit': add(tone(90,40,0.5,8),t0,0.8); add(noise(0.3,12),t0,0.2)
    for k,t0 in SP['sfx']: sfx(k,t0)
    for i in range(n): sfx('tick',T_PIV+0.55*i)
    sfx('hit',T_PIV+0.55*(n-1))
    sfx('whoosh',T_BIZ+2.6); sfx('fail',T_BIZ+2.2)
    for t0 in (3.4,3.9,4.4): sfx('ding',T_BIZ+t0)
    sfx('hit',T_CTA+0.3)
    for i in range(4): sfx('tick',T_CTA+1.5+0.28*i)
    sfx('pop',T_CTA+2.4); sfx('ding',T_CTA+3.15)
    out=out[:int(DUR*sr)]; fade=np.clip((DUR-np.arange(len(out))/sr)/0.6,0,1); out*=fade
    out=np.tanh(out*1.6)*0.9
    wf=wave.open(path,'wb'); wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes((out*32767).astype(np.int16).tobytes()); wf.close()
# ---------- render ----------
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--allow-file-access-from-files','--no-sandbox'])
    pg=br.new_page(viewport={'width':W,'height':H}); pg.goto('file://'+HP)
    pg.evaluate("Promise.all([document.fonts.load('80px Anton'),document.fonts.load('40px InterK'),document.fonts.load('40px InterB')])")
    pg.wait_for_timeout(300)
    if PREV:
        for p in PREV:
            pg.evaluate(f"R({p})"); pg.screenshot(path=f'/tmp/sp_{cid}_{p}.jpg',type='jpeg',quality=88)
        print('dur',round(DUR,2)); br.close(); sys.exit()
    tmpv=OUT+'.v.mp4'; wav=OUT+'.wav'; audio(wav)
    pr=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p',tmpv],stdin=subprocess.PIPE)
    for i in range(NF):
        pg.evaluate(f"R({i/FPS})"); pr.stdin.write(pg.screenshot(type='jpeg',quality=90))
    pr.stdin.close(); pr.wait(); br.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmpv,'-i',wav,'-c:v','copy','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',OUT])
os.remove(tmpv); os.remove(wav); print('done',OUT,round(DUR,1))
