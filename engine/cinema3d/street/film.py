import sys,os,json,subprocess,wave,io,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
from playwright.sync_api import sync_playwright
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly,butter,lfilter
A='/home/claude/apexnova-media/engine/assets/';FPS=24
LN=[("You're walking down a dark street.",[["You're walking down",0],["a dark street",1]]),("One shop has its lights on.",[["One shop has",0],["its lights on",1]]),("You never even notice, the one next door.",[["You never even notice",0],["the one next door",0]]),("That's a business, with no website.",[]),("People search, but they can't find you.",[["People search, but",0],["they can't find you",0]]),("A clear website, turns your lights on.",[["A clear website",0],["turns your lights on",1]]),("Comment demo, and I'll build you a free homepage.",[])]
K=Kokoro('/home/claude/tts/kokoro.onnx','/home/claude/tts/voices.bin')
def say(t):
    a,sr=K.create(t,voice='am_michael',speed=.98,lang='en-us');a=np.asarray(a,np.float32);m=np.abs(a)>.02;return a[max(0,np.argmax(m)-300):len(a)-np.argmax(m[::-1])+900]
vo=[say(l[0]) for l in LN];d=[len(a)/24000 for a in vo];g=.28
st=[.5];st+=[st[0]+d[0]+g];st+=[st[1]+d[1]+g];c1=st[2]+d[2]+.35;st+=[c1+.15];c2=st[3]+d[3]+.65;st+=[c2+.25];st+=[st[4]+d[4]+g];c3=st[5]+d[5]+1.0;st+=[c3+.3];DUR=st[6]+d[6]+1.1
w1=st[3];w2=st[3]+d[3]*.50;sw=st[5]+d[5]*.12;print('dur',round(DUR,2),'cuts',[round(x,2) for x in(c1,c2,c3)],'st',[round(x,2) for x in st])
JS="""()=>{const t=__T__,[c1,c2,c3,w1,w2,sw,D,s1,s2]=%s;const V=window.V,m=(a,b,k)=>a+(b-a)*k,cl=x=>Math.max(0,Math.min(1,x)),es=x=>{x=cl(x);return x*x*(3-2*x)};
const cam=(p,l,sh=1)=>{const b=Math.abs(Math.sin(t*5.2))*.022*sh;V.cam.position.set(p[0]+Math.sin(t*2.6)*.018*sh,p[1]+b,p[2]);V.cam.lookAt(l[0]+Math.sin(t*.9)*.03,l[1]+b*.6+Math.sin(t*1.3)*.02,l[2])};
const drop=(w,t0,x,y,z,ry=0)=>{const k=(t-t0)/.42;w.visible=k>0;if(k<=0)return;const u=cl(k),h=u<.6?m(7,0,Math.pow(u/.6,2)):Math.abs(Math.sin((u-.6)/.4*Math.PI))*.28;w.position.set(x,y+h,z);w.rotation.set(0,ry,0)};
Object.values(V.words).forEach(w=>w.visible=false);V.phone.visible=false;V.chips.forEach(c=>c.visible=false);V.phL.intensity=0;
if(t<c1){V.lights(1,0);const k=t/c1,z=m(27,13.2,k),a=es((t-s1+.1)/1.0),b=es((t-s2-.1)/1.1);const lx=m(m(0,-2.4,a),2.9,b),ly=m(2.6,2.3,a);cam([m(-.2,.35,k),m(1.15,1.62,es(k*1.6)),z],[lx,ly,0])}
else if(t<c2){V.lights(1,0);const k=(t-c1)/(c2-c1);cam([m(2.4,3.3,k),m(.72,1.0,k),m(14.2,13.2,k)],[2.9,2.0,3],.3);const W=V.words;if(t<w2-.05){drop(W.a2,w1,3.0,.03,5,-.04);drop(W.a1,w1+.14,3.0,W.a2.userData.h+.30,5,-.04)}else{drop(W.b2,w2,3.0,.03,5,.04);drop(W.b1,w2+.14,3.0,W.b2.userData.h+.30,5,.04)}}
else if(t<c3){const k=(t-c2)/(c3-c2),q=es((t-sw)/.75),on=t<sw+.35?0:(t<sw+.45?1:(t<sw+.55?.25:1));V.lights(1,on);cam([m(1.35,1.75,k),m(1.75,1.62,k),m(12.6,11.9,k)],[1.55,1.52,5],.25);const e=es((t-c2)/.5);V.phone.visible=true;V.phone.position.set(1.55,m(-2,2.02,e)+Math.sin(t*1.6)*.03,6.6);V.phone.rotation.set(-.03,m(-.7,-.12,e)+q*Math.PI+.22*q+Math.sin(t*1.1)*.04,0);V.sA.visible=q<.5;V.sB.visible=q>=.5;V.phL.position.set(1.55,1.9,7.7);V.phL.intensity=3.2*e;
[[-.40,3.05,7.0],[.46,2.30,7.05],[-.36,1.50,7.1]].forEach((p,i)=>{const c=V.chips[i],u=cl((t-sw-.75-i*.33)/.32);c.visible=u>0;const s=1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2);c.scale.setScalar(Math.max(.01,s)*.86);c.position.set(1.55+p[0],p[1]+Math.sin(t*1.8+i*2)*.025,p[2]);c.rotation.set(0,p[0]>0?-.14:.14,p[0]>0?-.05:.05)})}
else{V.lights(1,1);const k=(t-c3)/(D-c3);cam([m(-.5,.2,es(k)),m(1.0,1.35,k),m(15.4,16.4,k)],[0,1.75,4],.2);const W=V.words;drop(W.c2,c3+.12,-.05,.03,6.6,.03);drop(W.c1,c3+.30,-.05,W.c2.userData.h+.32,6.6,.03)}
V.draw(t+30);V.R.getContext().finish();}"""%json.dumps([c1,c2,c3,w1,w2,sw,DUR,st[1],st[2]])
F=lambda n,s:ImageFont.truetype({'a':'/home/claude/street/anton.ttf','k':'/usr/share/fonts/opentype/inter/Inter-Black.otf','b':'/usr/share/fonts/opentype/inter/Inter-Bold.otf'}[n],s)
VOLT=(231,253,46);INK=(11,20,23);eb=lambda t:1+2.7*(min(1,max(0,t))-1)**3+1.7*(min(1,max(0,t))-1)**2;C={}
def glowtext(size,items):
    im=Image.new('RGBA',size,(0,0,0,0));sh=Image.new('RGBA',size,(0,0,0,0));D=ImageDraw.Draw(im);S=ImageDraw.Draw(sh)
    for x,y,t,f,col,al in items:
        w=D.textlength(t,font=f);x0=x-w/2 if al=='c' else x;S.text((x0,y+4),t,font=f,fill=(0,0,0,240));D.text((x0,y),t,font=f,fill=col)
    o=sh.filter(ImageFilter.GaussianBlur(16));o.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)));o.alpha_composite(im);return o
def capimg(i):
    if i not in C:C[i]=glowtext((1080,460),[(540,30+k*100,tx,F('k',82 if len(tx)<22 else 74),VOLT if h else (255,255,255),'c') for k,(tx,h) in enumerate(LN[i][1])])
    return C[i]
def felix():
    if 'f' not in C:
        im=Image.open(A+'p5_cut.png').convert('RGBA');im=im.crop(im.getbbox());im=im.resize((470,int(im.height*470/im.width)),Image.LANCZOS);p=16;c=Image.new('RGBA',(im.width+2*p,im.height+2*p),(0,0,0,0));c.paste(im,(p,p));al=c.split()[3].filter(ImageFilter.MaxFilter(17));o=Image.new('RGBA',c.size,(0,0,0,0));o.paste(Image.new('RGBA',c.size,(238,243,246,255)),(0,0),al);o.alpha_composite(c);C['f']=o
        C['ct']=glowtext((700,330),[(64,10,'Free homepage',F('k',62),(255,255,255),'l'),(64,86,'demo',F('k',62),(255,255,255),'l'),(64,196,'apexnova.online',F('k',40),VOLT,'l'),(64,252,'@apexnova_felix',F('b',32),(170,190,205),'l')])
    return C['f'],C['ct']
def over(fr,t):
    fr=fr.convert('RGBA')
    for i,en in((0,st[1]-.05),(1,st[2]-.05),(2,c1),(4,st[5]-.05),(5,c3)):
        if st[i]-.05<=t<en:k=.86+.14*eb((t-st[i]+.05)/.25);c=capimg(i);c=c.resize((int(1080*k),int(460*k)),Image.BILINEAR);fr.alpha_composite(c,(540-c.width//2,1420+int(130*(1-k))))
    if t>=c3+.6:
        a,b=felix();k=eb((t-c3-.6)/.45);y=1290+int(760*(1-k));cv=Image.new('RGBA',fr.size,(0,0,0,0));cv.paste(a,(1080-a.width+30,y));fr.alpha_composite(cv);o=min(1,max(0,(t-c3-.9)/.35));q=b.copy();q.putalpha(q.split()[3].point(lambda v:int(v*o)));fr.alpha_composite(q,(0,1470))
    D=ImageDraw.Draw(fr);D.polygon([(78,132),(96,164),(60,164)],fill=VOLT);D.text((110,133),'APEXNOVA',font=F('k',30),fill=(238,243,246))
    return fr.convert('RGB')
def audio(p):
    sr=44100;n=int(DUR*sr);o=np.zeros(n+sr,np.float32);rg=np.random.default_rng(3);x=np.arange(n)/sr
    def ad(s,t,g=1):
        a=max(0,int(t*sr));s=s[:max(0,len(o)-a)];o[a:a+len(s)]+=s*g
    b,a=butter(2,[900/22050,7000/22050],'band');ad(lfilter(b,a,rg.standard_normal(n)),0,.022);b,a=butter(2,[120/22050,500/22050],'band');ad(lfilter(b,a,rg.standard_normal(n)),0,.05)
    for _ in range(int(DUR*22)):
        y=np.arange(int(.03*sr))/sr;f=rg.uniform(1500,4200);ad(np.sin(2*np.pi*f*y)*np.exp(-y*190),rg.uniform(0,DUR),rg.uniform(.004,.02))
    def pad(fr,t0,d_,g):
        y=np.arange(int(d_*sr))/sr;e=np.minimum(1,y/.8)*np.minimum(1,np.maximum(0,(d_-y))/1.0);ad(sum(np.sin(2*np.pi*f*y+np.sin(y*1.1+i)*.6)+.3*np.sin(4*np.pi*f*y) for i,f in enumerate(fr))*e,t0,g)
    pad([73.4,110,146.8,174.6],0,c1+.6,.026);pad([65.4,98,130.8,155.6],c1-.3,sw-c1+.9,.026);pad([87.3,130.8,174.6,261.6,329.6],sw-.2,c3-sw+1.0,.026);pad([130.8,196,261.6,329.6,392],c3-.4,DUR-c3+.6,.024)
    def key(f,t0,g=.08):
        y=np.arange(int(2.4*sr))/sr;ad((np.sin(2*np.pi*f*y)+.4*np.sin(4*np.pi*f*y)*np.exp(-y*3)+.12*np.sin(6*np.pi*f*y)*np.exp(-y*6))*np.exp(-y*2.1)*np.minimum(1,y/.004),t0,g)
    for i,f in enumerate([293.7,349.2,440,349.2,293.7,261.6]):key(f,.25+i*c1/6.2,.06)
    for i,f in enumerate([349.2,440,523.3,659.3,880]):key(f,sw+.35+i*.12,.08)
    for i,f in enumerate([523.3,659.3,784,1046.5]):key(f,c3+.1+i*.15,.06)
    t=.35
    while t<c1-.3:y=np.arange(int(.11*sr))/sr;ad((rg.standard_normal(len(y))*np.exp(-y*60)*.5+np.sin(2*np.pi*95*y)*np.exp(-y*38)),t,.075);t+=.604
    def thud(t0,g=.5):y=np.arange(int(.5*sr))/sr;ad(np.sin(2*np.pi*np.cumsum(120*np.exp(-y*7)+42)/sr)*np.exp(-y*8),t0,g);ad(rg.standard_normal(4000)*np.exp(-np.arange(4000)/500),t0,.07)
    for q in(w1+.25,w1+.37,w2+.25,w2+.39,c3+.37,c3+.55):thud(q)
    y=np.arange(int(.05*sr))/sr;ad(rg.standard_normal(len(y))*np.exp(-y*120),sw+.35,.3)
    for i in range(3):key(1318.5*(1+.12*i),sw+.80+i*.33,.09)
    m=int(.4*sr)
    for c in(c1,c2,c3,sw+.2):ad(rg.standard_normal(m)*np.hanning(m),c-.2,.05)
    o=o[:n]
    for s0,v in zip(st,vo):v=resample_poly(v,147,80).astype(np.float32);v*=.17/np.sqrt(np.mean(v**2));i=int(s0*sr);v=v[:n-i];o[i:i+len(v)]+=v
    o*=np.clip((DUR-x)/.7,0,1);o=np.tanh(o*1.45)*.93;wf=wave.open(p,'wb');wf.setnchannels(1);wf.setsampwidth(2);wf.setframerate(sr);wf.writeframes((o*32767).astype(np.int16).tobytes());wf.close()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']);pre=sys.argv[1]=='pre'
    W,H=(540,960) if pre else (864,1536);pg=b.new_page(viewport={'width':W,'height':H});pg.on('pageerror',lambda e:print('E',e));pg.on('console',lambda m:print('C',m.text[:600]) if m.type=='error' else None)
    pg.goto('file:///home/claude/street/street.html');pg.wait_for_function('window.READY',timeout=170000);pg.evaluate(f'V.resize({W},{H})')
    grab=lambda t:(pg.evaluate(JS.replace('__T__',f'{t:.4f}')),Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=97))))[1]
    if pre:
        ts=[.6,st[1]+1.2,c1-.2,w2-.15,c2-.2,st[4]+1.2,sw+.42,c3-.15,c3+.5,DUR-.4];sh=Image.new('RGB',(2000,1422))
        for i,t in enumerate(ts):sh.paste(over(grab(t).resize((1080,1920)),t).resize((400,711)),((i%5)*400,(i//5)*711))
        sh.save('pre.jpg')
    else:
        os.makedirs('fr',exist_ok=True)
        for i in range(int(DUR*FPS)):
            f=f'fr/{i:04d}.jpg'
            if not os.path.exists(f):grab(i/FPS).save(f,quality=95)
        audio('a.wav');pr=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-framerate',str(FPS),'-i','-','-i','a.wav','-vf','hqdn3d=1:1:2:2','-c:v','libx264','-preset','slow','-crf','22','-maxrate','8M','-bufsize','16M','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart','street-3d-sample.mp4'],stdin=subprocess.PIPE)
        for i in range(int(DUR*FPS)):pr.stdin.write(over(Image.open(f'fr/{i:04d}.jpg').resize((1080,1920),Image.LANCZOS),i/FPS).tobytes())
        pr.stdin.close();pr.wait();print('DONE')
    b.close()
