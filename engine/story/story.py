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
 'queue':dict(photo='p4_cut.png',state='confusing',key='DEMO',
   caps=[[0.3,2.8,'when a line has no signs,'],[2.8,4.6,"it's not actually the wait"],[4.6,7.0,'that makes you <b>walk away</b>']],
   pivot=['WHAT','REALLY','LOSES YOU','CUSTOMERS','IS NO','CLEAR NEXT STEP'],hl=[5],
   bcaps=[[0.2,2.6,"no clear next step?<br>they won't ask twice"],[2.8,5.6,'one clear <b>button</b> gets the call']],
   sfx=[('whoosh',0.1),('pop',1.4),('low',2.6),('pop',3.1),('fail',5.0),('whoosh',5.2)]),
 'button':dict(photo='p2_cut.png',state='slow',key='DEMO',
   caps=[[0.3,2.8,'when you press the lift button ten times,'],[2.8,4.6,"it's not actually the lift"],[4.6,7.0,'that makes you <b>give up</b>']],
   pivot=['WHAT','REALLY','LOSES YOU','CUSTOMERS','IS A','DEAD BUTTON'],hl=[5],
   bcaps=[[0.2,2.6,"a button that does nothing?<br>they won't press twice"],[2.8,5.6,'a button that <b>works</b> gets the enquiry']],
   sfx=[('beep',1.2),('beep',1.65),('beep',2.05),('beep',2.4),('beep',2.7),('beep',2.98),('beep',3.25),('beep',3.5),('beep',3.75),('beep',4.0),('buzz',4.5),('fail',5.6)]),
 'hours':dict(photo='p3_cut.png',state='old',key='DEMO',label='CHECK THIS TODAY',
   caps=[[0.3,2.6,'when the website says open till 8,'],[2.6,4.3,'but the door says closed,'],[4.3,5.7,"you don't wait."],[5.7,7.0,'you <b>go next door</b>']],
   pivot=['WRONG','HOURS AND','OLD DETAILS','COST YOU','CUSTOMERS'],hl=[2],
   bcaps=[[0.2,2.6,"wrong hours online?<br>they lose trust"],[2.8,5.6,'keep it <b>up to date</b>']],
   sfx=[('whoosh',0.2),('pop',0.4),('thud',1.5),('thud',1.9),('fail',2.5),('low',3.2),('whoosh',4.7)]),
 'umbrella':dict(photo='p5_cut.png',state='slow',key='DEMO',
   caps=[[0.3,2.8,'when your umbrella flips inside out,'],[2.8,4.6,"it's not actually the wind"],[4.6,7.0,'that <b>ruins your day</b>']],
   pivot=['WHAT','REALLY','LOSES YOU','CUSTOMERS','IS A','BROKEN SITE'],hl=[5],
   bcaps=[[0.2,2.6,"a broken site?<br>they won't come back"],[2.8,5.6,'a site that <b>just works</b> keeps them']],
   sfx=[('whoosh',1.4),('thud',1.9),('fail',2.6),('low',3.4),('whoosh',4.8)]),
 'keys':dict(photo='p1_cut.png',state='lost',key='DEMO',
   caps=[[0.3,2.8,"when you can't find your keys,"],[2.8,4.6,"it's not actually the door"],[4.6,7.0,'that keeps you <b>locked out</b>']],
   pivot=['IF','CUSTOMERS','CAN\'T FIND','YOUR NUMBER','THEY WON\'T','CALL'],hl=[3],
   bcaps=[[0.2,2.6,"phone number hidden?<br>they won't hunt for it"],[2.8,5.6,'put it <b>front and centre</b>']],
   sfx=[('pop',1.5),('pop',1.9),('pop',2.3),('pop',2.7),('low',3.2),('fail',4.0),('whoosh',4.9)]),
 'gps':dict(photo='p2_cut.png',state='lost',key='DEMO',
   caps=[[0.3,2.8,'when your map keeps saying "recalculating",'],[2.8,4.6,"it's not actually the road"],[4.6,7.0,'that <b>wears you out</b>']],
   pivot=['A','CLEAR PATH','GETS','CUSTOMERS','TO YOU'],hl=[1],label='THE FIX',
   bcaps=[[0.2,2.6,"a confusing path?<br>they turn around"],[2.8,5.6,'a <b>clear path</b> gets the enquiry']],
   sfx=[('beep',1.0),('beep',1.8),('beep',2.6),('buzz',3.4),('fail',4.0),('whoosh',4.9)]),
 'sticky':dict(photo='p3_cut.png',state='confusing',key='DEMO',
   caps=[[0.3,2.8,'when your wall is covered in sticky notes,'],[2.8,4.6,"it's not actually the notes"],[4.6,7.0,'that make you <b>lose track</b>']],
   pivot=['WHAT','REALLY','LOSES YOU','CUSTOMERS','IS','TOO MUCH CLUTTER'],hl=[5],
   bcaps=[[0.2,2.6,"too much on the page?<br>they can't find a thing"],[2.8,5.6,'keep it <b>simple and clear</b>']],
   sfx=[('pop',0.5),('pop',0.9),('pop',1.3),('pop',1.7),('pop',2.1),('pop',2.5),('low',3.2),('fail',4.0),('whoosh',4.9)]),
 'order':dict(photo='p4_cut.png',state='confusing',key='DEMO',
   caps=[[0.3,2.6,'when you ask for a burger'],[2.6,4.2,'and they bring a salad,'],[4.2,7.0,"you don't blame the food, you <b>lose trust</b>"]],
   pivot=['SAY','WHAT YOU','DO','SO CUSTOMERS','GET WHAT','THEY EXPECT'],hl=[2],label='THE FIX',
   bcaps=[[0.2,2.6,"site says one thing?<br>they expect another"],[2.8,5.6,'say what you do <b>clearly</b>']],
   sfx=[('pop',1.5),('whoosh',2.9),('thud',3.5),('fail',4.0),('whoosh',4.9)]),
}
cid=sys.argv[1]; OUT=sys.argv[2]; PREV=[float(x) for x in sys.argv[3:]]
SP=dict(C[cid]); SP['id']=cid
if os.environ.get('LV'): SP['lv']=[int(x) for x in os.environ['LV'].split(',')]
else:
    # rotate layouts so consecutive Reels never share a design: counter lives in engine/layout_counter.txt
    _cf=os.path.dirname(HERE)+'/layout_counter.txt'; _n=int(open(_cf).read().strip()) if os.path.exists(_cf) else 0
    SP['lv']=[_n%3,(_n+_n//3)%3,(2*_n+_n//3)%3]; open(_cf,'w').write(str(_n+1))
# ---------- voiceover (Kokoro neural TTS) ----------
import re
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
KOK=Kokoro('/home/claude/tts/kokoro.onnx','/home/claude/tts/voices.bin'); VOICE=os.environ.get('VOICE','am_michael')
def say(text,speed=1.05):
    a,sr=KOK.create(text,voice=VOICE,speed=speed,lang='en-us'); a=np.asarray(a,np.float32)
    # trim silence at both ends
    m=np.abs(a)>0.02; 
    if m.any(): i=np.argmax(m); j=len(a)-np.argmax(m[::-1]); a=a[max(0,i-300):j+600]
    return a,sr
def clean(x): return re.sub(r'<br>',' ',re.sub(r'<[^>]+>','',x))
def fit(frags,maxd,gap=0.1,speed=1.05):
    """speak fragments one after another; speed up until total <= maxd. returns (clips, starts offsets, total, sr)"""
    sp=speed
    while True:
        clips=[say(f,sp) for f in frags]; sr=clips[0][1]
        tot=sum(len(c[0])/sr for c in clips)+gap*(len(clips)-1)
        if tot<=maxd or sp>=1.4: break
        sp=min(1.4,sp*max(1.04,tot/maxd*0.98))
    offs=[];t=0
    for c in clips: offs.append(t); t+=len(c[0])/sr+gap
    return clips,offs,tot,sr
VO=[]  # (start_time, mono 24k array)
sr_v=24000
# story: retime captions to speech
frags=[clean(c[2]) for c in SP['caps']]
clips,offs,tot,sr=fit(frags,6.4)
t0=0.35
caps=[]
for i,c in enumerate(SP['caps']):
    st=t0+offs[i]; en=(t0+offs[i+1]) if i+1<len(offs) else 7.0
    caps.append([max(0.05,st-0.05),en,c[2]]); VO.append((st,clips[i][0]))
SP['caps']=caps
# pivot: one sentence, chunk times from prefix lengths
PS={'push':"what really loses you customers is a confusing site.",'battery':"what really loses you customers is a slow website.",'street':"if google can't find you, customers can't either.",'night':"your website should work while you sleep.",'shop':"your website is your shop front. make it look open.",'queue':"what really loses you customers is no clear next step.",'button':"what really loses you customers is a dead button.",'hours':"wrong hours and old details cost you customers.",'umbrella':"what really loses you customers is a broken site.",'keys':"if customers can't find your number, they won't call.",'gps':"a clear path gets customers to you.",'sticky':"what really loses you customers is too much clutter.",'order':"say what you do, so customers get what they expect."}[cid]
pw=PS.split(); pv=SP['pivot']
full,sr=say(PS,1.0); fd=len(full)/sr
# map each chunk to a word count by walking the sentence words
def norm(w): return re.sub(r"[^a-z']","",w.lower())
toks=[norm(w) for w in pw]; ends=[]; k=0
for ch in pv:
    k+=len(ch.split())
    ends.append(min(k,len(pw)))
ptimes=[0.0]
for e in ends[:-1]:
    pre,_=say(' '.join(pw[:e]),1.0); ptimes.append(min(fd*0.97,len(pre)/sr))
# keep chunks readable: minimum 0.42s apart
for i in range(1,len(ptimes)): ptimes[i]=max(ptimes[i],ptimes[i-1]+0.42)
PIV_START=0.15
ptimes=[p+PIV_START for p in ptimes]
SP['ptimes']=ptimes
PIV=max(ptimes[-1]+0.55,PIV_START+fd+0.25)+0.45
pivot_audio=(PIV_START,full)
T_PIV=7.0; T_BIZ=T_PIV+PIV
# biz captions + voice
b1=clean(SP['bcaps'][0][2]); b2=clean(SP['bcaps'][1][2])
c1,_,d1,_=fit([b1],2.4); c2,_,d2,_=fit([b2],2.6)
BV=[(0.3,c1[0][0]),(2.85,c2[0][0])]
ctext="Want to see yours? Comment DEMO, and I'll build you a free homepage demo."
cc,_,dc,_=fit([ctext],4.6,speed=1.0)
CV=(0.45,cc[0][0])
T_CTA=T_BIZ+5.6; DUR=T_CTA+5.8; NF=int(DUR*FPS); n=len(SP['pivot'])
# sticker
def sticker(path,hgt=900,stroke=16):
    im=Image.open(path).convert('RGBA'); im=im.crop(im.getbbox()); r=hgt/im.height; im=im.resize((int(im.width*r),hgt),Image.LANCZOS)
    pad=stroke+6; c=Image.new('RGBA',(im.width+2*pad,im.height+2*pad),(0,0,0,0)); c.paste(im,(pad,pad))
    al=c.split()[3].filter(ImageFilter.MaxFilter(stroke*2+1)); out=Image.new('RGBA',c.size,(0,0,0,0))
    st=Image.new('RGBA',c.size,(238,243,246,255)); out.paste(st,(0,0),al); out.alpha_composite(c)
    return out
stk=sticker(ASSETS+SP['photo']); b=io.BytesIO(); stk.save(b,'PNG'); STK='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(); STK_R=stk.height/stk.width

THEMES={
'volt':None,
'sunset':dict(e7fd2e='ff8a3d',b9cc19='d96a1f',c9dd22='f0792b',**{'001820':'1a0b2e','003c4e':'3b1d5e','005a74':'6b2fa0','7185a9':'b79ae0','eef3f6':'fff1e6','0c3341':'2a1347','1f5266':'4d2a78','1e3a47':'3d2160','12323d':'2d1650','06222c':'22103a','1d4152':'43256b','3b6577':'6b4a96','31697f':'7a4fb0','02080b':'0d0518'}),
'mint':dict(e7fd2e='35f2a6',b9cc19='1fbf80',c9dd22='2ad98f',**{'001820':'03140f','003c4e':'0a3d2e','005a74':'0f7a58','7185a9':'7fbfa6','eef3f6':'ecfbf4','0c3341':'0a2d22','1f5266':'17583f','1e3a47':'123d2e','12323d':'0c3326','06222c':'07261c','1d4152':'14452f','3b6577':'3f7a62','31697f':'2e8a68','02080b':'010806'}),
'royal':dict(e7fd2e='ffc83d',b9cc19='d9a21a',c9dd22='f0b92b',**{'001820':'070b26','003c4e':'18267a','005a74':'2b3fc4','7185a9':'98a6ef','eef3f6':'eef1ff','0c3341':'0f1a52','1f5266':'27388f','1e3a47':'1a2766','12323d':'121d5a','06222c':'0c1445','1d4152':'223077','3b6577':'4458b0','31697f':'5468d0','02080b':'02030f'}),
'ocean':dict(e7fd2e='2de2ff',b9cc19='12b4d1',c9dd22='1dcbe8',**{'001820':'00101c','003c4e':'003a5e','005a74':'006fa8','7185a9':'7fa8c9','eef3f6':'eaf6fc','0c3341':'08304a','1f5266':'12597f','1e3a47':'0f3f5c','12323d':'0a334d','06222c':'062a40','1d4152':'124a6c','3b6577':'3c7391','31697f':'2c88b0','02080b':'01070c'}),
'rose':dict(e7fd2e='ff5fa8',b9cc19='d63a85',c9dd22='ee4d99',**{'001820':'1c0618','003c4e':'4a1040','005a74':'8a1f78','7185a9':'c797c0','eef3f6':'fff0f8','0c3341':'330a2c','1f5266':'5e1d55','1e3a47':'44133d','12323d':'36102f','06222c':'2a0b25','1d4152':'4f1748','3b6577':'8a4a82','31697f':'a04a96','02080b':'0e030c'}),
}
THEME_NAME=os.environ.get('THEME','volt'); TMAP=THEMES[THEME_NAME] or {}
ACC=TMAP.get('e7fd2e','e7fd2e'); BGC=TMAP.get('001820','001820')
html=f"""<html><head><meta charset="utf-8"><style>
@font-face{{font-family:Anton;src:url(file://{ASSETS}anton.woff)}}
@font-face{{font-family:InterK;src:url(file:///usr/share/fonts/opentype/inter/Inter-Black.otf)}}
@font-face{{font-family:InterB;src:url(file:///usr/share/fonts/opentype/inter/Inter-Bold.otf)}}
html,body{{margin:0;background:#{BGC};width:1080px;height:1920px;overflow:hidden}}
#stage{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
#cap{{position:absolute;left:0;top:1440px;width:1080px;box-sizing:border-box;padding:0 70px;text-align:center;font-family:InterK;font-size:76px;line-height:1.12;color:#fff;text-shadow:0 4px 0 rgba(0,0,0,.55),0 0 26px rgba(0,0,0,.7);transform-origin:50% 50%;opacity:0}}
#cap b{{color:#{ACC}}}
</style></head><body><div id="stage"></div><div id="cap"></div><script>
const SP={json.dumps(SP)};const TMAP={json.dumps(TMAP)};const TH=s=>Object.keys(TMAP).length?s.replace(/#([0-9a-fA-F]{{6}})\\b/g,(m,h)=>TMAP[h.toLowerCase()]?'#'+TMAP[h.toLowerCase()]:m):s;const T_PIV={T_PIV},T_BIZ={T_BIZ},T_CTA={T_CTA};const STICKER="{STK}";const STK_R={STK_R};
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
    for i in range(n): sfx('tick',T_PIV+ptimes[i])
    sfx('hit',T_PIV+ptimes[-1])
    sfx('whoosh',T_BIZ+2.6); sfx('fail',T_BIZ+2.2)
    for t0 in (3.4,3.9,4.4): sfx('ding',T_BIZ+t0)
    sfx('hit',T_CTA+0.3)
    for i in range(4): sfx('tick',T_CTA+1.5+0.28*i)
    sfx('pop',T_CTA+2.4); sfx('ding',T_CTA+3.15)
    out*=0.5
    def addv(a,t0,g=1.0):
        a=resample_poly(a,147,80).astype(np.float32); a=a/max(1e-6,np.abs(a).max())*0.85
        i0=int(t0*sr); a=a[:max(0,len(out)-i0)]; out[i0:i0+len(a)]+=a*g
    for st,a in VO: addv(a,st)
    addv(pivot_audio[1],T_PIV+pivot_audio[0])
    for st,a in BV: addv(a,T_BIZ+st)
    addv(CV[1],T_CTA+CV[0])
    out=out[:int(DUR*sr)]; fade=np.clip((DUR-np.arange(len(out))/sr)/0.6,0,1); out*=fade
    out=np.tanh(out*1.5)*0.92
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
