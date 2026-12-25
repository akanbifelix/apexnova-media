"""Skit engine: multi scene Reels with several talking characters.
Usage: python3 skit.py NAME out.mp4 [preview seconds ...]   Add a skit = entry in S + scene functions K.<fn> in skit.js"""
import sys,json,os,io,base64,wave,subprocess,re,numpy as np
from PIL import Image,ImageFilter
from playwright.sync_api import sync_playwright
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
HERE=os.path.dirname(os.path.abspath(__file__)); ASSETS=os.path.dirname(HERE)+'/assets/'; W,H,FPS=1080,1920,30
V={'n':('am_michael',1.0),'santa':('am_santa',1.12),'elf':('am_puck',1.12),'deer':('bm_george',1.0),'bella':('af_bella',1.1)}
# scene: (fn, [(who, spoken, caption)], tail seconds, {opts})
S={
'santa':dict(photo='p1_cut.png',music='jingle',scenes=[
 ('fly',[('elf',"Santa! Next stop, Bella's Bakery.","Next stop,<br>Bella's Bakery!"),('santa',"Ho ho ho! Let me check the website.","Ho ho ho! Let me<br>check the <b>website</b>")],.25,{'pre':.7}),
 ('load',[('santa',"Hmm. It's still loading.","Hmm. It's<br>still loading."),('elf',"It's been loading since Halloween.","It's been loading<br>since <b>Halloween</b>")],.45,{}),
 ('old',[('santa',"It says, Merry Christmas, two thousand and nine.","It says Merry<br>Christmas <b>2009</b>"),('elf',"But where's the address?","But where's<br>the address?"),('santa',"There's only a button that plays music.","There's only a button<br>that plays <b>music</b>")],.7,{}),
 ('deer',[('deer',"Next door has a map. And a book now button.","Next door has a map.<br>And a <b>Book now</b> button.")],.35,{'pre':.35}),
 ('shops',[('bella',"Hey! Where are my presents?","Hey! Where are<br>my presents?!")],.5,{'pre':2.3}),
 ('punch',[('n',"Even Santa won't wait, for a slow website.",'')],.4,{}),
 ('cta',[('n',"Comment DEMO, and I'll build you a free homepage demo. Merry Christmas!",'')],.9,{'pre':.5,'min':5.8})],
 sfx=[('fly',0.1,'whoosh'),('load',1.2,'low'),('deer',0.05,'pop'),('shops',.2,'whoosh'),('shops',1.8,'thud'),('shops',2.05,'thud'),('shops',2.3,'thud'),('shops',2.55,'thud'),('shops',2.8,'thud'),('punch',0,'hit'),('cta',.3,'hit'),('cta',2.4,'pop'),('cta',3.15,'ding')]),
'merry':dict(photo='p1_cut.png',music='silent',scenes=[
 ('hello',[('n',"If you run a small business, this one is for you.","If you run a small business,<br>this one is <b>for you</b>")],.2,{}),
 ('year',[('n',"For the late nights.","For the late nights."),('n',"The early mornings.","The early mornings."),('n',"And the customers you never gave up on.","And the customers<br>you <b>never gave up on</b>")],.4,{}),
 ('close',[('n',"Today, close the laptop.","Today, <b>close</b><br>the laptop.")],1.0,{}),
 ('feast',[('n',"Eat too much.","Eat too much."),('n',"Laugh too loud.","Laugh too loud."),('n',"You earned it.","You <b>earned it</b>.")],.5,{}),
 ('merry',[('n',"Merry Christmas, from Felix at ApexNova.","from Felix at <b>ApexNova</b>")],1.0,{'pre':.35}),
 ('gift',[('n',"And here is my gift to you.",'My gift to you.'),('n',"Comment DEMO, for a free homepage demo.","A free homepage demo<br>for <b>your business</b>")],1.1,{'pre':.2})],
 sfx=[('year',0,'whoosh'),('close',1.35,'thud'),('close',1.45,'ding'),('merry',.1,'hit'),('merry',.4,'hit'),('gift',.9,'whoosh'),('gift',1.1,'ding'),('gift',2.4,'pop')]),
}
name=sys.argv[1];OUT=sys.argv[2];PREV=[float(x) for x in sys.argv[3:]];sk=S[name]
KOK=Kokoro('/home/claude/tts/kokoro.onnx','/home/claude/tts/voices.bin')
def say(text,who):
    vo,sp=V[who];a,sr=KOK.create(text,voice=vo,speed=sp,lang='en-us');a=np.asarray(a,np.float32);m=np.abs(a)>.02
    i=np.argmax(m);j=len(a)-np.argmax(m[::-1]);return a[max(0,i-300):j+600],sr
SK=[];VO=[];T=0
for fn,lines,tail,o in sk['scenes']:
    u=o.get('pre',.15);L=[]
    for who,sp,cap in lines:
        a,sr=say(sp,who);d=len(a)/sr;L.append(dict(s=round(u,3),e=round(u+d,3),who=who,cap=cap));VO.append((T+u,a,sr));u+=d+.16
    d=max(u-.16+tail,o.get('min',0));SK.append(dict(fn=fn,t0=round(T,3),d=round(d,3),lines=L));T+=d
DUR=T;NF=int(DUR*FPS);T0={s['fn']:s['t0'] for s in SK}
def sticker(path,hgt=1000,stroke=16):
    im=Image.open(path).convert('RGBA');im=im.crop(im.getbbox());r=hgt/im.height;im=im.resize((int(im.width*r),hgt),Image.LANCZOS);pad=stroke+6
    c=Image.new('RGBA',(im.width+2*pad,im.height+2*pad),(0,0,0,0));c.paste(im,(pad,pad));al=c.split()[3].filter(ImageFilter.MaxFilter(stroke*2+1))
    out=Image.new('RGBA',c.size,(0,0,0,0));out.paste(Image.new('RGBA',c.size,(238,243,246,255)),(0,0),al);out.alpha_composite(c);return out
st=sticker(ASSETS+sk['photo']);b=io.BytesIO();st.save(b,'PNG');STK='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
html=f"""<html><head><meta charset="utf-8"><style>
@font-face{{font-family:Anton;src:url(file://{ASSETS}anton.woff)}}
@font-face{{font-family:InterK;src:url(file:///usr/share/fonts/opentype/inter/Inter-Black.otf)}}
@font-face{{font-family:InterB;src:url(file:///usr/share/fonts/opentype/inter/Inter-Bold.otf)}}
html,body{{margin:0;background:#001820;width:1080px;height:1920px;overflow:hidden}}#stage{{position:absolute;left:0;top:0}}
#cap{{position:absolute;left:0;top:1440px;width:1080px;box-sizing:border-box;padding:0 60px;text-align:center;font-family:InterK;font-size:74px;line-height:1.12;color:#fff;text-shadow:0 4px 0 rgba(0,0,0,.55),0 0 26px rgba(0,0,0,.8);opacity:0}}#cap b{{color:#e7fd2e}}
</style></head><body><div id="stage"></div><div id="cap"></div><script>
const SP={{pivot:[],hl:[]}},T_PIV=0,T_BIZ=0,T_CTA=0,TH=s=>s,SC={{}};const SK={json.dumps(SK)};const STICKER="{STK}",STK_R={st.height/st.width},HATP=[0.0,0.055,0.40,0];
{open(HERE+'/core.js').read().split('// ---------- main ----------')[0]}
{open(HERE+'/skit.js').read()}
</script></body></html>"""
HP=f'/tmp/skit_{name}.html';open(HP,'w').write(html)
def audio(path):
    sr=44100;n=int(DUR*sr)+sr;out=np.zeros(n,np.float32);rng=np.random.default_rng(5)
    def add(s,t0,g=1.):
        a=int(t0*sr);s=s[:max(0,n-a)];out[a:a+len(s)]+=s*g
    def tone(f0,f1,d,k=18): x=np.arange(int(d*sr))/sr;f=f0+(f1-f0)*x/d;return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-x*k)
    def noise(d,k=30): x=np.arange(int(d*sr))/sr;return rng.standard_normal(len(x)).astype(np.float32)*np.exp(-x*k)
    N={'C':261.63,'D':293.66,'E':329.63,'F':349.23,'G':392.,'A':440.,'B':493.88}
    fr=lambda s:N[s[0]]*(2 if "'" in s else 1)
    def bell(f,d): x=np.arange(int(d*sr))/sr;return (np.sin(2*np.pi*2*f*x)+.45*np.sin(2*np.pi*4*f*x)*np.exp(-x*5)+.2*np.sin(2*np.pi*6.01*f*x)*np.exp(-x*9))*np.exp(-x*3.2)
    # both tunes are public domain (Jingle Bells 1857, Silent Night 1818)
    if sk['music']=='jingle':
        beat=60/196;mel="E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4"
        t=0;notes=mel.split();i=0
        while t<DUR-.6:
            m=notes[i%len(notes)];k=1;f=fr(m);d=float(m[1:]);add(bell(f,min(1.2,d*beat+.5)),t,.085);t+=d*beat;i+=1
        for q in range(int(DUR/beat)):
            add(noise(.05,60),q*beat,.045)
            if q%2==0: add(tone(131 if q%8<4 else 98,131 if q%8<4 else 98,.22,9),q*beat,.16)
    else:
        beat=60/104;mel="G1.5 A.5 G1 E3 G1.5 A.5 G1 E3 D'2 D'1 B3 C'2 C'1 G3 A2 A1 C'1.5 B.5 A1 G1.5 A.5 G1 E3 A2 A1 C'1.5 B.5 A1 G1.5 A.5 G1 E3 D'2 D'1 F'1.5 D'.5 B1 C'3 E'3 C'1 G1 E1 G1.5 F.5 D1 C6"
        t=.1
        for m in mel.split():
            f=fr(m);d=float(re.sub(r"[A-G]'?","",m))
            if t>DUR-.5: break
            add(bell(f,min(2.6,d*beat+1.)),t,.11);t+=d*beat
        ch=[(130.8,164.8,196.)]*4+[(98,146.8,196.)]*2+[(130.8,164.8,196.)]*2+[(87.3,130.8,174.6)]*2+[(130.8,164.8,196.)]*2+[(87.3,130.8,174.6)]*2+[(130.8,164.8,196.)]*2+[(98,146.8,196.)]*2+[(130.8,164.8,196.)]*6
        bar=beat*3;env=np.hanning(int(bar*1.5*sr))
        for q in range(int(DUR/bar)+1):
            x=np.arange(len(env))/sr;add(sum(np.sin(2*np.pi*f*x) for f in ch[q%len(ch)])*env,max(0,q*bar-.3),.035)
    def sfx(k,t0):
        if k=='thud': add(tone(140,50,.25,14),t0,.7);add(noise(.08,60),t0,.2)
        elif k=='pop': add(tone(420,900,.1,30),t0,.4)
        elif k=='ding': add(tone(1318,1318,.5,7)+.5*tone(1975,1975,.5,9),t0,.25)
        elif k=='whoosh': m=int(.45*sr);add(noise(.45,4)*np.sin(np.pi*np.arange(m)/m),t0,.25)
        elif k=='low': add(tone(80,60,.5,5),t0,.4)
        elif k=='hit': add(tone(90,40,.5,8),t0,.6);add(noise(.3,12),t0,.13)
    for fn,dt,k in sk['sfx']: sfx(k,T0[fn]+dt)
    # duck music under speech
    g=np.ones(n,np.float32)
    for t0,a,_ in VO: i=int(t0*sr);g[max(0,i-3000):i+int(len(a)/24000*sr)+3000]=.55
    ker=np.ones(6000)/6000;g=np.convolve(g,ker,'same')[:n];out*=g
    for t0,a,_ in VO:
        a=resample_poly(a,147,80).astype(np.float32);r=np.sqrt(np.mean(a**2));a=np.clip(a*(.16/max(r,1e-6)),-1,1);i=int(t0*sr);a=a[:n-i];out[i:i+len(a)]+=a
    out=out[:int(DUR*sr)];out*=np.clip((DUR-np.arange(len(out))/sr)/.6,0,1);out=np.tanh(out*1.5)*.92
    w=wave.open(path,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((out*32767).astype(np.int16).tobytes());w.close()
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--allow-file-access-from-files','--no-sandbox']);pg=br.new_page(viewport={'width':W,'height':H})
    pg.on('pageerror',lambda e:print('JS ERROR',e));pg.goto('file://'+HP)
    pg.evaluate("Promise.all(['Anton','InterK','InterB'].map(f=>document.fonts.load('60px '+f)))");pg.wait_for_timeout(300)
    print(name,'dur',round(DUR,2),[(s['fn'],s['t0'],s['d']) for s in SK])
    if PREV:
        n=16;fs=[]
        ts=[s['t0']+s['d']*f for s in SK for f in ((.45,.92) if PREV==[0] else ())] or PREV
        for i,p in enumerate(ts):
            pg.evaluate(f"R({p})");f=f'/tmp/sk_{name}_{i}.jpg';pg.screenshot(path=f,type='jpeg',quality=85);fs.append(f)
        c=5 if len(fs)>4 else len(fs);r=-(-len(fs)//c);sh=Image.new('RGB',(c*400,r*711))
        for i,f in enumerate(fs): sh.paste(Image.open(f).resize((400,711)),((i%c)*400,(i//c)*711))
        sh.save(f'/tmp/sheet_{name}.jpg');br.close();sys.exit()
    tv=OUT+'.v.mp4';wv=OUT+'.wav';audio(wv)
    pr=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p',tv],stdin=subprocess.PIPE)
    for i in range(NF): pg.evaluate(f"R({i/FPS})");pr.stdin.write(pg.screenshot(type='jpeg',quality=90))
    pr.stdin.close();pr.wait();br.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tv,'-i',wv,'-c:v','copy','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',OUT]);os.remove(tv);os.remove(wv);print('done',OUT)
