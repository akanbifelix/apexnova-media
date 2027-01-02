"""Cinematic 3D story Reels. python3 film.py NAME pre [t ...]  -> /tmp/pre_NAME.jpg contact sheet
python3 film.py NAME OUT.mp4 -> full render (about 20 minutes on 2 cores, resumes if stopped)"""
import sys,os,json,subprocess,wave,io,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from playwright.sync_api import sync_playwright
from scipy.signal import resample_poly,butter,lfilter
HERE=os.path.dirname(os.path.abspath(__file__));A=os.path.join(HERE,'../../assets/');FPS=24
CTA="Comment demo, and I'll build you a free homepage."
# story lines: (spoken, [[caption line, highlight]...]); piv: two spoken halves; pb: problem; fx: fix
S={
'night':dict(photo='p3_cut.png',story=[("At 3 A M, you're asleep.",[["at 3am",0],["you're asleep",1]]),("Their website isn't.",[["their website",0],["isn't",1]]),("It's still booking customers.",[["it's still",0],["booking customers",1]])],piv=("Your website should work","while you sleep."),pb=("No website? No leads while you sleep.",[["no website, no leads",0],["while you sleep",0]]),fx=("Get a site, that works nights.",[["get a site that",0],["works nights",1]]),mood='night'),
'umbrella':dict(photo='p5_cut.png',story=[("When your umbrella flips inside out,",[["when your umbrella",0],["flips inside out,",1]]),("it's not actually the wind,",[["it's not actually",0],["the wind",0]]),("that ruins your day.",[["that ruins",0],["your day",1]])],piv=("What really loses you customers","is a broken site."),pb=("A broken site? They won't come back.",[["a broken site?",0],["they won't come back",0]]),fx=("A site that just works, keeps them.",[["a site that just works",1],["keeps them",0]]),mood='rain'),
'keys':dict(photo='p1_cut.png',story=[("When you can't find your keys,",[["when you can't",0],["find your keys,",1]]),("it's not actually the door,",[["it's not actually",0],["the door",0]]),("that keeps you locked out.",[["that keeps you",0],["locked out",1]])],piv=("If customers can't find your number,","they won't call."),pb=("Phone number hidden? They won't hunt for it.",[["phone number hidden?",0],["they won't hunt for it",0]]),fx=("Put it front, and centre.",[["put it",0],["front and centre",1]]),mood='night',tail=1.3),
'gps':dict(photo='p2_cut.png',story=[("When your map keeps saying recalculating,",[["when your map keeps",0],["saying \"recalculating\"",1]]),("it's not actually the road,",[["it's not actually",0],["the road",0]]),("that wears you out.",[["that wears",0],["you out",1]])],piv=("A clear path","gets customers to you."),pb=("A confusing path? They turn around.",[["a confusing path?",0],["they turn around",0]]),fx=("A clear path, gets the enquiry.",[["a clear path",1],["gets the enquiry",0]]),mood='day'),
'sticky':dict(photo='p3_cut.png',story=[("When your wall is covered in sticky notes,",[["when your wall is covered",0],["in sticky notes,",1]]),("it's not actually the notes,",[["it's not actually",0],["the notes",0]]),("that make you lose track.",[["that make you",0],["lose track",1]])],piv=("What really loses you customers","is too much clutter."),pb=("Too much on the page? They can't find a thing.",[["too much on the page?",0],["they can't find a thing",0]]),fx=("Keep it simple, and clear.",[["keep it",0],["simple and clear",1]]),mood='day'),
'order':dict(photo='p4_cut.png',story=[("When you ask for a burger,",[["when you ask",0],["for a burger",1]]),("and they bring a salad,",[["and they bring",0],["a salad,",0]]),("you don't blame the food. You lose trust.",[["you don't blame the food",0],["you lose trust",1]])],piv=("Say what you do,","so they get what they expect."),pb=("Site says one thing? They expect another.",[["site says one thing?",0],["they expect another",0]]),fx=("Say what you do, clearly.",[["say what you do",0],["clearly",1]]),mood='warm'),
'hours':dict(photo='p5_cut.png',story=[("When the website says open till 8,",[["when the website says",0],["open till 8,",1]]),("but the door says closed,",[["but the door says",0],["closed,",1]]),("you don't wait.",[["you don't",0],["wait",0]]),("You go next door.",[["you go",0],["next door",1]])],piv=("Wrong hours, and old details,","cost you customers."),pb=("Wrong hours online? They lose trust.",[["wrong hours online?",0],["they lose trust",0]]),fx=("Keep it up to date.",[["keep it",0],["up to date",1]]),mood='day'),
'kettle':dict(photo='p2_cut.png',story=[("When the kettle takes forever,",[["when the kettle",0],["takes forever,",1]]),("it's not actually the water,",[["it's not actually",0],["the water",0]]),("that makes you give up.",[["that makes you",0],["give up",1]])],piv=("What really loses you customers","is a slow website."),pb=("A slow site? They won't wait.",[["a slow site?",0],["they won't wait",0]]),fx=("A fast site, keeps them.",[["a fast site",1],["keeps them",0]]),mood='warm'),
'shelf':dict(photo='p4_cut.png',story=[("When you walk into a shop with empty shelves,",[["when you walk into a shop",0],["with empty shelves,",1]]),("it's not actually the shop,",[["it's not actually",0],["the shop",0]]),("that makes you turn around.",[["that makes you",0],["turn around",1]])],piv=("What really loses you customers","is an empty homepage."),pb=("Nothing to see? They leave.",[["nothing to see?",0],["they leave",0]]),fx=("Show what you offer, up front.",[["show what you offer",1],["up front",0]]),mood='day'),
'bell':dict(photo='p3_cut.png',story=[("When you ring the bell and nobody comes,",[["when you ring the bell",0],["and nobody comes,",1]]),("it's not actually the bell,",[["it's not actually",0],["the bell",0]]),("that makes you leave.",[["that makes you",0],["leave",1]])],piv=("What really loses you customers","is no reply."),pb=("No quick reply? They go elsewhere.",[["no quick reply?",0],["they go elsewhere",0]]),fx=("Make it easy, to reach you.",[["make it easy",0],["to reach you",1]]),mood='day'),
'menu':dict(photo='p1_cut.png',story=[("When the menu text is too tiny to read,",[["when the menu text",0],["is too tiny to read,",1]]),("it's not actually the food,",[["it's not actually",0],["the food",0]]),("that makes you walk out.",[["that makes you",0],["walk out",1]])],piv=("Tiny text on a phone","loses you customers."),pb=("Can't read it? They won't order.",[["can't read it?",0],["they won't order",0]]),fx=("Big, clear text, gets orders.",[["big, clear text",1],["gets orders",0]]),mood='warm'),
'lift':dict(photo='p5_cut.png',story=[("When you press the lift button ten times,",[["when you press",0],["the lift button ten times,",1]]),("it's not actually the button,",[["it's not actually",0],["the button",0]]),("that makes it come faster.",[["that makes it",0],["come faster",1]])],piv=("What really loses you customers","is a button that does nothing."),pb=("Buttons that do nothing? They click away.",[["buttons that do nothing?",0],["they click away",0]]),fx=("Every button works, first time.",[["every button works",1],["first time",0]]),mood='day'),
'wobble':dict(photo='p2_cut.png',story=[("When the table wobbles,",[["when the table",0],["wobbles,",1]]),("it's not actually the coffee,",[["it's not actually",0],["the coffee",0]]),("that makes you leave.",[["that makes you",0],["leave",1]])],piv=("What really loses you customers","is a site that wobbles."),pb=("Page jumping around? They lose their place.",[["page jumping around?",0],["they lose their place",0]]),fx=("Keep it steady, and solid.",[["keep it steady",1],["and solid",0]]),mood='warm'),
'pull':dict(photo='p4_cut.png',story=[("When you push a door that says pull,",[["when you push a door",0],["that says pull,",1]]),("it's not actually the door,",[["it's not actually",0],["the door",0]]),("that makes you feel lost.",[["that makes you",0],["feel lost",1]])],piv=("A confusing page","loses you customers."),pb=("Can't see where to tap? They give up.",[["can't see where to tap?",0],["they give up",0]]),fx=("Make the next step obvious.",[["make the next step",0],["obvious",1]]),mood='day'),
'price':dict(photo='p1_cut.png',story=[("When you can't see a price on anything,",[["when you can't see",0],["a price on anything,",1]]),("it's not actually the products,",[["it's not actually",0],["the products,",0]]),("that makes you walk out.",[["that makes you",0],["walk out",1]])],piv=("Hidden prices","lose you customers."),pb=("No price shown? They won't ask.",[["no price shown?",0],["they won't ask",0]]),fx=("Show the price, up front.",[["show the price",1],["up front",0]]),mood='warm'),
'sign':dict(photo='p5_cut.png',story=[("When you walk past a shop with no sign,",[["when you walk past",0],["a shop with no sign,",1]]),("it's not actually the street,",[["it's not actually",0],["the street",0]]),("that makes you miss it.",[["that makes you",0],["miss it",1]])],piv=("No clear name","loses you customers."),pb=("Can't tell what you do? They walk on.",[["can't tell what you do?",0],["they walk on",0]]),fx=("Say what you do, right at the top.",[["say what you do",1],["right at the top",0]]),mood='warm'),
'form':dict(photo='p2_cut.png',story=[("When a form has twenty questions,",[["when a form has",0],["twenty questions,",1]]),("it's not actually the pen,",[["it's not actually",0],["the pen",0]]),("that makes you give up.",[["that makes you",0],["give up",1]])],piv=("A long form","loses you customers."),pb=("Too many boxes? They close the page.",[["too many boxes?",0],["they close the page",0]]),fx=("Ask for just a name and number.",[["ask for just",0],["name and number",1]]),mood='day'),
'poster':dict(photo='p3_cut.png',story=[("When the poster in the window is from last year,",[["when the poster in the window",0],["is from last year,",1]]),("it's not actually the shop,",[["it's not actually",0],["the shop",0]]),("that makes you doubt them.",[["that makes you",0],["doubt them",1]])],piv=("An outdated site","loses you customers."),pb=("Old info online? They think you've closed.",[["old info online?",0],["they think you've closed",0]]),fx=("Keep it fresh, and up to date.",[["keep it fresh",1],["and up to date",0]]),mood='day'),
'manual':dict(photo='p1_cut.png',story=[("When the instruction manual is two hundred pages,",[["when the instruction manual",0],["is two hundred pages,",1]]),("it's not actually the gadget,",[["it's not actually",0],["the gadget",0]]),("that makes you put it down.",[["that makes you",0],["put it down",1]])],piv=("Too much to read","loses you customers."),pb=("Walls of text? They won't read it.",[["walls of text?",0],["they won't read it",0]]),fx=("Keep it short. One clear step.",[["keep it short",1],["one clear step",0]]),mood='warm'),
'gate':dict(photo='p4_cut.png',story=[("When a path ends at a locked gate,",[["when a path ends",0],["at a locked gate,",1]]),("it's not actually the walk,",[["it's not actually",0],["the walk",0]]),("that makes you turn back.",[["that makes you",0],["turn back",1]])],piv=("A dead end page","loses you customers."),pb=("Link goes nowhere? They leave.",[["link goes nowhere?",0],["they leave",0]]),fx=("Every link leads somewhere.",[["every link",1],["leads somewhere",0]]),mood='day'),
'number':dict(photo='p2_cut.png',story=[("When the shop has no number on the wall,",[["when the shop has",0],["no number on the wall,",1]]),("it's not actually the street,",[["it's not actually",0],["the street",0]]),("that makes you give up.",[["that makes you",0],["give up",1]])],piv=("Hidden contact details","lose you customers."),pb=("Can't find a number? They won't call.",[["can't find a number?",0],["they won't call",0]]),fx=("Show how to reach you, up front.",[["show how to reach you",1],["up front",0]]),mood='day'),
}
NAME=sys.argv[1];MODE=sys.argv[2];C=S[NAME];WK=f'/tmp/r_{NAME}';os.makedirs(WK,exist_ok=True)
lines=[l[0] for l in C['story']]+[*C['piv'],C['pb'][0],C['fx'][0],CTA]
vf=WK+'/vo.npz';key=json.dumps(lines)
if os.path.exists(vf) and str(np.load(vf,allow_pickle=True)['key'])==key:
    z=np.load(vf,allow_pickle=True);vo=[z[f'a{i}'] for i in range(len(lines))]
else:
    from kokoro_onnx import Kokoro
    K=Kokoro('/home/claude/tts/kokoro.onnx','/home/claude/tts/voices.bin')
    def say(t):
        a,sr=K.create(t,voice='am_michael',speed=.98,lang='en-us');a=np.asarray(a,np.float32);m=np.abs(a)>.02;return a[max(0,np.argmax(m)-300):len(a)-np.argmax(m[::-1])+900]
    vo=[say(l) for l in lines];np.savez(vf,key=key,**{f'a{i}':a for i,a in enumerate(vo)})
d=[len(a)/24000 for a in vo];n=len(C['story']);g=.30;st=[];x=.45
for i in range(n):st.append(x);x+=d[i]+g
c1=x+.35+C.get('tail',0);st.append(c1+.12);w2=c1+.12+d[n]+.10;st.append(w2);c2=w2+d[n+1]+.60;st.append(c2+.25);st.append(st[-1]+d[n+2]+.28);sw=st[-1]+.10;c3=max(st[-1]+d[n+3]+.75,sw+2.15);st.append(c3+.25);DUR=max(st[-1]+d[n+4]+.9,c3+4.0)
T=dict(s=st[:n],d=d[:n],c1=c1,w1=st[n],w2=w2,c2=c2,sw=sw,c3=c3,D=DUR);print(NAME,'dur',round(DUR,2),{k:(np.round(v,2).tolist()) for k,v in T.items()},flush=True)
F=lambda n,s:ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-%s.otf'%{'k':'Black','b':'Bold'}[n],s)
VOLT=(231,253,46);eb=lambda t:1+2.7*(min(1,max(0,t))-1)**3+1.7*(min(1,max(0,t))-1)**2;CC={}
def glowtext(size,items):
    im=Image.new('RGBA',size,(0,0,0,0));sh=Image.new('RGBA',size,(0,0,0,0));D=ImageDraw.Draw(im);Q=ImageDraw.Draw(sh)
    for x,y,t,f,col,al in items:
        w=D.textlength(t,font=f);x0=x-w/2 if al=='c' else x;Q.text((x0,y+4),t,font=f,fill=(0,0,0,240));D.text((x0,y),t,font=f,fill=col)
    o=sh.filter(ImageFilter.GaussianBlur(16));o.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)));o.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)));o.alpha_composite(im);return o
caps=[(st[i],(st[i+1] if i<n-1 else c1),C['story'][i][1]) for i in range(n)]+[(st[n+2],st[n+3],C['pb'][1]),(st[n+3],c3,C['fx'][1])]
def capimg(i):
    if i not in CC:
        it=[]
        for k,(tx,h) in enumerate(caps[i][2]):
            s=84
            while F('k',s).getlength(tx)>940:s-=2
            it.append((540,30+k*102,tx,F('k',s),VOLT if h else (255,255,255),'c'))
        CC[i]=glowtext((1080,460),it)
    return CC[i]
def felix():
    if 'f' not in CC:
        im=Image.open(A+C['photo']).convert('RGBA');im=im.crop(im.getbbox());im=im.resize((470,int(im.height*470/im.width)),Image.LANCZOS);p=16;c=Image.new('RGBA',(im.width+2*p,im.height+2*p),(0,0,0,0));c.paste(im,(p,p));al=c.split()[3].filter(ImageFilter.MaxFilter(17));o=Image.new('RGBA',c.size,(0,0,0,0));o.paste(Image.new('RGBA',c.size,(238,243,246,255)),(0,0),al);o.alpha_composite(c);CC['f']=o
        CC['ct']=glowtext((720,380),[(64,10,'Comment DEMO',F('k',62),VOLT,'l'),(64,92,'for a free',F('k',56),(255,255,255),'l'),(64,160,'homepage demo',F('k',56),(255,255,255),'l'),(64,262,'apexnova.online',F('k',38),VOLT,'l'),(64,314,'@apexnova_felix',F('b',32),(205,218,228),'l')])
    return CC['f'],CC['ct']
grad=None
def over(fr,t):
    global grad
    fr=fr.convert('RGBA')
    if grad is None:
        a=np.zeros((1920,1080),np.uint8);yy=np.arange(1920);a[:]=(np.clip((yy-1250)/500,0,1)**1.2*120)[:,None];grad=Image.new('RGBA',(1080,1920),(2,8,12,255));grad.putalpha(Image.fromarray(a))
    fr.alpha_composite(grad)
    for i,(a0,en,_) in enumerate(caps):
        if a0-.05<=t<en-.05:k=.86+.14*eb((t-a0+.05)/.25);c=capimg(i);c=c.resize((int(1080*k),int(460*k)),Image.BILINEAR);fr.alpha_composite(c,(540-c.width//2,1420+int(130*(1-k))))
    if t>=c3+.55:
        a,b=felix();k=eb((t-c3-.55)/.45);y=int(1300+760*(1-k));cv=Image.new('RGBA',fr.size,(0,0,0,0));cv.paste(a,(1080-a.width+34,y));fr.alpha_composite(cv);o=min(1,max(0,(t-c3-.8)/.35));q=b.copy();q.putalpha(q.split()[3].point(lambda v:int(v*o)));fr.alpha_composite(q,(0,1440))
    D=ImageDraw.Draw(fr);D.polygon([(78,132),(96,164),(60,164)],fill=VOLT);D.text((110,133),'APEXNOVA',font=F('k',30),fill=(238,243,246),stroke_width=1,stroke_fill=(10,24,30));return fr.convert('RGB')
def audio(p):
    sr=44100;n_=int(DUR*sr);o=np.zeros(n_+sr*4,np.float32);rg=np.random.default_rng(sum(map(ord,NAME)));x=np.arange(n_)/sr;Y=lambda s:np.arange(int(s*sr))/sr
    def ad(s,t,g=1):
        a=max(0,int(t*sr));s=s[:max(0,len(o)-a)];o[a:a+len(s)]+=s*g
    def band(lo,hi,m=None):b,a=butter(2,[lo/22050,hi/22050],'band');return lfilter(b,a,rg.standard_normal(m or n_))
    def pad(fr,t0,d_,g):
        y=Y(d_);e=np.minimum(1,y/.8)*np.minimum(1,np.maximum(0,(d_-y))/1.0);ad(sum(np.sin(2*np.pi*f*y+np.sin(y*1.1+i)*.6)+.3*np.sin(4*np.pi*f*y) for i,f in enumerate(fr))*e,t0,g)
    def ky(f,t0,g=.08):
        y=Y(2.4);ad((np.sin(2*np.pi*f*y)+.4*np.sin(4*np.pi*f*y)*np.exp(-y*3)+.12*np.sin(6*np.pi*f*y)*np.exp(-y*6))*np.exp(-y*2.1)*np.minimum(1,y/.004),t0,g)
    def thud(t0,g=.5):y=Y(.5);ad(np.sin(2*np.pi*np.cumsum(120*np.exp(-y*7)+42)/sr)*np.exp(-y*8),t0,g);ad(rg.standard_normal(4000)*np.exp(-np.arange(4000)/500),t0,.07)
    def pop(t0,g=.16,f=520):y=Y(.09);ad(np.sin(2*np.pi*np.cumsum(f+f*1.2*np.exp(-y*60))/sr)*np.exp(-y*48),t0,g)
    def step(t0,g=.075):y=Y(.11);ad((rg.standard_normal(len(y))*np.exp(-y*60)*.5+np.sin(2*np.pi*95*y)*np.exp(-y*38)),t0,g)
    def wh(t0,g=.05,s=.4):m=int(s*sr);ad(rg.standard_normal(m)*np.hanning(m),t0-s/2,g)
    def beep(t0,f=1100,g=.05):y=Y(.12);ad(np.sign(np.sin(2*np.pi*f*y))*.5*np.minimum(1,(.12-y)/.02),t0,g)
    def knock(t0,g=.3):y=Y(.12);ad(np.sin(2*np.pi*190*y)*np.exp(-y*45)+rg.standard_normal(len(y))*np.exp(-y*120)*.3,t0,g)
    m=C['mood'];s=st
    if m=='rain':
        ad(band(900,7000),0,.026);ad(band(120,500),0,.05)
        for _ in range(int(DUR*22)):y=Y(.03);f=rg.uniform(1500,4200);ad(np.sin(2*np.pi*f*y)*np.exp(-y*190),rg.uniform(0,DUR),rg.uniform(.004,.02))
    elif m=='night':ad(band(100,400),0,.022);y=x;ad(np.sin(2*np.pi*4300*y)*(np.sin(2*np.pi*19*y)>0.2)*(np.sin(2*np.pi*.8*y)>.1)*np.clip(1-(y-c1)/1,0,1),0,.0035 if NAME=='keys' else 0)
    elif m=='day':ad(band(300,2500)*(0.6+.4*np.sin(x*.9)),0,.012)
    else:ad(band(200,1400),0,.030)
    if NAME=='gps':
        for _ in range(16):
            t0=rg.uniform(0,DUR);f=rg.uniform(2600,3900)
            for k in range(3):y=Y(.07);ad(np.sin(2*np.pi*(f+500*np.sin(y*60))*y)*np.hanning(len(y)),t0+k*.11,.010)
    CH=dict(night=([73.4,110,146.8,174.6],[65.4,98,130.8,155.6]),rain=([73.4,110,146.8,174.6],[65.4,98,130.8,155.6]),day=([87.3,130.8,164.8,220],[73.4,110,146.8,174.6]),warm=([82.4,123.5,164.8,207.7],[69.3,110,138.6,164.8]))[m]
    pad(CH[0],0,c1+.6,.024);pad(CH[1],c1-.3,sw-c1+.9,.026);pad([87.3,130.8,174.6,261.6,329.6],sw-.2,c3-sw+1.0,.026);pad([130.8,196,261.6,329.6,392],c3-.4,DUR-c3+.6,.024)
    b0=CH[0][2]*2;ml=[1,1.189,1.498,1.189,1,.891] if m in('night','rain') else [1,1.26,1.498,2,1.498,1.26]
    for i,f in enumerate(ml):ky(b0*f,.2+i*c1/6.2,.055)
    for i,f in enumerate([349.2,440,523.3,659.3,880]):ky(f,sw+.35+i*.12,.08)
    for i,f in enumerate([523.3,659.3,784,1046.5]):ky(f,c3+.1+i*.15,.06)
    # story effects
    if NAME=='night':
        for i,t0 in enumerate((s[1]+.55,s[2]+.1,s[2]+.75)):ky(1318.5*(1+.12*i),t0,.09);pop(t0,.08)
        t0=.2
        while t0<s[1]:mm=int(1.3*sr);ad(band(250,900,mm)*np.hanning(mm),t0,.06);t0+=1.66*2
    if NAME=='umbrella':
        fl=s[0]+d[0]*.62;q=int(1.6*sr);ad(band(250,1300,q)*np.hanning(q),fl-.9,.42);thud(fl+.02,.35);ad(rg.standard_normal(5000)*np.exp(-np.arange(5000)/900),fl,.20);q=int(2.0*sr);ad(band(200,900,q)*np.hanning(q),fl+.5,.2)
        t0=.15
        while t0<fl-.2:step(t0,.10);t0+=.53
        for k in range(8):ad(rg.standard_normal(1500)*np.exp(-np.arange(1500)/260),fl+.25+k*.24,.07)
    if NAME=='keys':
        for k in range(int((s[1]-.2)/.31)):step(.25+k*.31,.055)
        for k in range(5):knock(s[1]+.35+k*.17,.10 if k%2 else .16)
        for k in range(5):y=Y(.5);ad(np.sin(2*np.pi*(3100+k*640)*y)*np.exp(-y*16),c1-1.1+k*.07,.03)
        ky(1760,c1-.75,.05)
    if NAME=='gps':
        for t0 in(s[0]+.5,s[0]+1.2,s[0]+1.9,s[1]+.3,s[1]+1.0):beep(t0);beep(t0+.15,880)
        for k in range(5):step(s[1]+k*.4,.07)
        for k in range(2):mm=int(.6*sr);ad(band(500,1800,mm)*np.hanning(mm),s[2]+.2+k*.75,.12)
    if NAME=='sticky':
        for k in range(26):pop(.1+k*s[1]/26+rg.uniform(-.03,.03),.05,rg.uniform(420,900))
        for k in range(9):wh(s[2]+k*.14,.018,.25)
    if NAME=='order':
        arr=s[1]+d[1]*.62;ky(1046,s[0]+.2,.07);pop(s[0]+.2,.12)
        for k in range(4):step(arr-1.15+k*.27,.07)
        knock(arr,.35);y=Y(.4);ad(np.sin(2*np.pi*2100*y)*np.exp(-y*18),arr,.05);ky(196,s[2]+.5,.06);ky(185,s[2]+.85,.06)
        for _ in range(22):y=Y(.25);ad(np.sin(2*np.pi*rg.uniform(1800,4200)*y)*np.exp(-y*30),rg.uniform(0,DUR),.006)
    if NAME=='hours':
        for k in range(4):step(.2+k*.52,.08)
        for k in range(4):knock(s[1]+.5+k*.31,.15)
        y=Y(.5);ky(174.6,s[1]+.9,.07)
        for k in range(5):step(s[3]+k*.40,.08)
    if NAME=='kettle':
        for k in range(int(s[1]/.46)):y=Y(.05);ad(np.sin(2*np.pi*900*y)*np.exp(-y*90),.4+k*.46,.03)
        mm=int((s[2]-s[0])*sr);ad(band(300,1500,mm)*np.hanning(mm)*np.linspace(.2,1,mm),s[0],.09)
        for k in range(6):step(s[2]+.7+k*.4,.08)
    if NAME=='shelf':
        for k in range(5):step(.1+k*.3,.08)
        for k in range(2):mm=int(.5*sr);ad(band(500,1800,mm)*np.hanning(mm),s[1]+.3+k*.7,.08)
        for k in range(6):step(s[2]+.8+k*.4,.08)
    if NAME=='menu':
        for k in range(5):step(.1+k*.3,.08)
        for k in range(3):y=Y(.12);ad(np.sin(2*np.pi*(420+60*k)*y)*np.exp(-y*30),s[1]+.2+k*.45,.05)
        for k in range(6):step(s[2]+.8+k*.4,.08)
    if NAME=='lift':
        for k in range(int((s[2]-.3)/.55)):beep(.25+k*.55,1500,.06);knock(.25+k*.55,.05)
        for k in range(2):mm=int(.5*sr);ad(band(500,1800,mm)*np.hanning(mm),s[2]+.3+k*.6,.07)
    if NAME=='wobble':
        for k in range(int((s[2]+.2)/.30)):knock(.3+k*.30,.045+.05*min(1,k*.30/max(.5,s[1])))
        for k in range(2):mm=int(.5*sr);ad(band(300,1400,mm)*np.hanning(mm),s[2]+.3+k*.6,.07)
    if NAME=='pull':
        for k in range(int((s[2]-.3)/.62)):knock(.7+k*.62,.16 if k%2 else .10)
        for k in range(5):step(s[2]+.3+k*.35,.06)
        ky(196,s[2]+.5,.05)
    if NAME=='sign':
        for k in range(4):step(.1+k*.3,.08)
        for k in range(2):mm=int(.5*sr);ad(band(500,1800,mm)*np.hanning(mm),s[1]+.3+k*.7,.07)
        for k in range(6):step(s[2]+.9+k*.4,.08)
    if NAME=='form':
        for k in range(int((s[2]-.3)/.34)):y=Y(.05);ad(np.sin(2*np.pi*1300*y)*np.exp(-y*90)*.6+rg.standard_normal(len(y))*np.exp(-y*140)*.2,.4+k*.34,.05)
        mm=int(.5*sr);ad(band(500,1800,mm)*np.hanning(mm),s[2]+.3,.08);ky(196,s[2]+.5,.05)
    if NAME=='poster':
        for k in range(4):step(.1+k*.3,.08)
        for k in range(2):mm=int(.5*sr);ad(band(500,1800,mm)*np.hanning(mm),s[1]+.3+k*.7,.07)
        for k in range(6):step(s[2]+.9+k*.4,.08)
    if NAME=='manual':
        for k in range(int((s[2]-.3)/.5)):mm=int(.18*sr);ad(band(1500,6000,mm)*np.hanning(mm),.5+k*.5,.05)
        mm=int(.5*sr);ad(band(500,1800,mm)*np.hanning(mm),s[2]+.3,.08);ky(196,s[2]+.5,.05)
    if NAME=='price':
        for k in range(5):step(.1+k*.3,.08)
        for k in range(2):mm=int(.5*sr);ad(band(500,1800,mm)*np.hanning(mm),s[1]+.3+k*.7,.08)
        for k in range(6):step(s[2]+.8+k*.4,.08)
    if NAME=='gate':
        for k in range(int((s[0]+.9)/.55)):step(.2+k*.55,.07)
        for k in range(4):knock(s[1]+.4+k*.22,.14 if k%2 else .20)
        for k in range(6):step(s[2]+.9+k*.4,.08)
    if NAME=='number':
        for k in range(4):step(.1+k*.3,.08)
        for k in range(2):mm=int(.5*sr);ad(band(500,1800,mm)*np.hanning(mm),s[1]+.3+k*.7,.07)
        for k in range(6):step(s[2]+.9+k*.4,.08)
    nA=dict(gate=2,number=2,poster=2,manual=2,sign=2,form=2,pull=2,price=2,lift=2,wobble=2,bell=2,kettle=2,shelf=2,menu=2,night=2,umbrella=3,keys=2,gps=2,sticky=3,order=2,hours=2)[NAME];nB=dict(gate=2,number=2,poster=2,manual=2,sign=2,form=2,pull=2,price=2,lift=3,wobble=2,bell=2,kettle=3,shelf=2,menu=2,night=2,umbrella=3,keys=2,gps=3,sticky=2,order=3,hours=2)[NAME]
    for k in range(nA):thud(st[n]+.25+k*.17,.42)
    for k in range(nB):thud(w2+.25+k*.17,.42)
    if NAME not in('umbrella','sticky','menu'):
        for k in range(3 if NAME in('keys','order') else 2):thud(c3+.37+k*.17,.42)
    else:
        for k in range(4):ad(rg.standard_normal(700)*np.exp(-np.arange(700)/90),c3+.35+k*.17,.16)
        wh(c3+1.4,.07);ky(1318.5,c3+1.7,.09)
    for i in range(3):ky(1318.5*(1+.12*i),sw+.80+i*.33,.09)
    for c in(c1,c2,c3,sw+.3):wh(c,.05)
    o=o[:n_]
    for s0,v in zip(st,vo):v=resample_poly(v,147,80).astype(np.float32);v*=.17/np.sqrt(np.mean(v**2));i=int(s0*sr);v=v[:n_-i];o[i:i+len(v)]+=v
    o*=np.clip((DUR-x)/.7,0,1);o=np.tanh(o*1.45)*.93;wf=wave.open(p,'wb');wf.setnchannels(1);wf.setsampwidth(2);wf.setframerate(sr);wf.writeframes((o*32767).astype(np.int16).tobytes());wf.close()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']);pre=MODE=='pre'
    W,H=(540,960) if pre else (864,1536);pg=b.new_page(viewport={'width':W,'height':H});pg.set_default_timeout(280000);pg.on('pageerror',lambda e:print('E',e));pg.on('console',lambda m:print('C',m.text[:900]) if m.type=='error' else None)
    pg.goto(f'file://{HERE}/main.html?s={NAME}');pg.wait_for_function('window.READY',timeout=170000);pg.evaluate(f'V.resize({W},{H})');TJ=json.dumps(T)
    def ok(t):
        if pg.evaluate(f"()=>{{V.frame({t:.4f},{TJ});return document.querySelector('canvas').getContext('webgl2').isContextLost()}}"):print('CONTEXT LOST, run again to resume');os._exit(3)
    grab=lambda t:(ok(t),Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=97))))[1]
    if pre:
        ts=[float(v) for v in sys.argv[3:]]
        if not ts:
            ts=[.05,st[0]+.9]+([st[1]-.25]);ts+=[st[1]+.35,st[1]+d[1]]+([st[2]+.35] if n==3 else [st[2]+.4,st[3]+.7])+[c1-.1,w2-.1,c2-.1,st[n+2]+.8,sw+.42,c3-.1,c3+.7,DUR-.4]
        im=[over(grab(t).resize((1080,1920)),t).resize((400,711)) for t in ts];r=-(-len(im)//5);sh=Image.new('RGB',(2000,711*r))
        for i,q in enumerate(im):sh.paste(q,((i%5)*400,(i//5)*711))
        sh.save(f'/tmp/pre_{NAME}.jpg',quality=90)
    else:
        os.makedirs(WK+'/fr',exist_ok=True);N=int(DUR*FPS)
        for i in range(N):
            f=f'{WK}/fr/{i:04d}.jpg'
            if not os.path.exists(f):grab(i/FPS).save(f+'.tmp','JPEG',quality=95);os.rename(f+'.tmp',f)
            if i%60==0:print(i,N,flush=True)
        audio(WK+'/a.wav');pr=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-framerate',str(FPS),'-i','-','-i',WK+'/a.wav','-vf','hqdn3d=1:1:2:2','-c:v','libx264','-preset','veryfast','-crf','20','-maxrate','9M','-bufsize','18M','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',MODE],stdin=subprocess.PIPE)
        for i in range(N):pr.stdin.write(over(Image.open(f'{WK}/fr/{i:04d}.jpg').resize((1080,1920),Image.LANCZOS),i/FPS).tobytes())
        pr.stdin.close();pr.wait();print('DONE',MODE,flush=True)
    b.close()
