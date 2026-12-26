import sys,os,json,subprocess,wave,io,re,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from playwright.sync_api import sync_playwright
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly,butter,lfilter
A='/home/claude/apexnova-media/engine/assets/';FPS=24
LN=[("You built something beautiful.",[["You built something",0],["beautiful",1]]),("But nobody can find it.",[["But nobody",0],["can find it",0]]),("A good website turns the lights on.",[["A good website",0],["turns the lights on",1]]),("And puts you on the map.",[["and puts you",0],["on the map",1]]),("Comment demo, and I'll show you yours.",[])]
K=Kokoro('/home/claude/tts/kokoro.onnx','/home/claude/tts/voices.bin')
def say(t):
    a,sr=K.create(t,voice='am_michael',speed=.93,lang='en-us');a=np.asarray(a,np.float32);m=np.abs(a)>.02;return a[max(0,np.argmax(m)-300):len(a)-np.argmax(m[::-1])+900]
vo=[say(l[0]) for l in LN];d=[len(a)/24000 for a in vo]
st=[.7];cut1=st[0]+d[0]+.55;st.append(cut1+.35);cut2=st[1]+d[1]+.45;st.append(cut2+.30);st.append(st[2]+d[2]+.30);cut3=st[3]+d[3]+.75;st.append(cut3+.35);DUR=st[4]+d[4]+1.0
on=st[2]+d[2]*.62;pin=st[3]+d[3]*.35
print('dur',round(DUR,2),[round(x,2) for x in(cut1,cut2,cut3,on,pin)])
JS="""(t)=>{const [c1,c2,c3,on,pin,D]=%s;const V=window.V,m=(a,b,k)=>a+(b-a)*k,cl=x=>Math.max(0,Math.min(1,x)),es=x=>{x=cl(x);return x*x*(3-2*x)};
const go=(a,b,la,lb,k)=>{V.cam.position.set(m(a[0],b[0],k),m(a[1],b[1],k),m(a[2],b[2],k));V.cam.lookAt(m(la[0],lb[0],k),m(la[1],lb[1],k),m(la[2],lb[2],k))};
const Y=V.CY;if(t<c1)go([1.5,Y-.55,48.6],[.2,Y+.25,45.2],[0,Y+1.1,34],[-.6,Y+1.9,31],t/c1);
else if(t<c2){const k=(t-c1)/(c2-c1);go([7,1.5,16],[3.2,1.7,8.5],[-10,4.6,-11],[-11,4.3,-11],k)}
else if(t<c3){const k=es((t-c2)/(c3-c2)*.9+.05);go([1.6,2.5,9],[-2.2,3.6,7.6],[-11,4.4,-11],[-13.7,6.3,-11],k)}
else{const k=(t-c3)/(D-c3);go([4.5,6.2,38],[2.4,7.4,43],[-2,6.6,0],[-1.5,7.0,0],k)}
const g=t<on?0:Math.min(1,(t-on)/.16)*(t<on+.34&&t>on+.2?.35:1);V.glow(Math.max(g,.0));
const p=(t-pin)/.55;V.pin.visible=p>0;if(p>0){const k=cl(p),y=k<.62?m(26,0,Math.pow(k/.62,2)):Math.abs(Math.sin((k-.62)/.38*Math.PI))*1.1;V.pin.position.set(V.CAB.x+.9,V.CAB.y+6.0+y+(k>=1?Math.sin((t-pin)*2)*.12:0),V.CAB.z+.4);V.pin.rotation.y=.35+(k>=1?Math.sin((t-pin-.55)*1.2)*.5:0)}
V.pFi.uniforms.ex.value=(t>=c1&&t<c3)?1.32:1.06;V.draw(t+20);V.R.getContext().finish();}"""%json.dumps([cut1,cut2,cut3,on,pin,DUR])
F=lambda n,s:ImageFont.truetype({'a':'/tmp/anton.ttf','k':'/usr/share/fonts/opentype/inter/Inter-Black.otf','b':'/usr/share/fonts/opentype/inter/Inter-Bold.otf'}[n],s)
if not os.path.exists('/tmp/anton.ttf'):
    from fontTools.ttLib import TTFont;f=TTFont(A+'anton.woff');f.flavor=None;f.save('/tmp/anton.ttf')
VOLT=(231,253,46);INK=(11,20,23)
eb=lambda t:1+2.7*(min(1,max(0,t))-1)**3+1.7*(min(1,max(0,t))-1)**2
C={}
def capimg(i):
    if i in C:return C[i]
    im=Image.new('RGBA',(1080,460),(0,0,0,0));sh=Image.new('RGBA',im.size,(0,0,0,0));D=ImageDraw.Draw(im);S=ImageDraw.Draw(sh);y=30
    for tx,h in LN[i][1]:
        f=F('k',82);w=D.textlength(tx,font=f);S.text((540-w/2,y+5),tx,font=f,fill=(0,0,0,235));D.text((540-w/2,y),tx,font=f,fill=VOLT if h else (255,255,255));y+=100
    o=sh.filter(ImageFilter.GaussianBlur(16));o.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)));o.alpha_composite(im);C[i]=o;return o
def cta():
    if 'c' in C:return C['c']
    im=Image.new('RGBA',(1080,760),(0,0,0,0));D=ImageDraw.Draw(im);f=F('k',52);t='COMMENT';w=D.textlength(t,font=f)+6*18;x=540-w/2
    D.rounded_rectangle((150,40,930,470),46,fill=VOLT)
    for ch in t:D.text((x,84),ch,font=f,fill=INK);x+=D.textlength(ch,font=f)+18
    f=F('a',270);w=D.textlength('DEMO',font=f);D.text((540-w/2,108),'DEMO',font=f,fill=INK)
    f=F('k',50);t='Free homepage demo';w=D.textlength(t,font=f);s2=Image.new('RGBA',im.size,(0,0,0,0));ImageDraw.Draw(s2).text((540-w/2,520),t,font=f,fill=(0,0,0,255));im.alpha_composite(s2.filter(ImageFilter.GaussianBlur(10)));im.alpha_composite(s2.filter(ImageFilter.GaussianBlur(3)));D=ImageDraw.Draw(im);D.text((540-w/2,515),t,font=f,fill=(255,255,255));C['c']=im;return im
def over(fr,t):
    fr=fr.convert('RGBA')
    for i in range(4):
        en=[cut1,cut2,st[3]-.05,cut3][i]
        if st[i]-.05<=t<en:
            k=.86+.14*eb((t-st[i]+.05)/.25);c=capimg(i);c=c.resize((int(1080*k),int(460*k)),Image.BILINEAR);fr.alpha_composite(c,(540-c.width//2,1400+int(130*(1-k))))
    if t>=cut3+.25:
        k=max(.02,eb((t-cut3-.25)/.4));c=cta().resize((max(2,int(1080*min(k,1.08))),max(2,int(760*min(k,1.08)))),Image.BILINEAR);x=540-c.width//2;y=1130+int(380*(1-k));cv=Image.new('RGBA',fr.size,(0,0,0,0));cv.paste(c,(x,y));fr.alpha_composite(cv)
    D=ImageDraw.Draw(fr);f=F('k',30);D.polygon([(78,132),(96,164),(60,164)],fill=VOLT);D.text((110,133),'APEXNOVA',font=f,fill=(238,243,246))
    if fr.size and any(0<=t-c<.10 for c in(cut1,cut2,cut3)):fr=Image.blend(fr,Image.new('RGBA',fr.size,(255,236,205,255)),.22)
    return fr.convert('RGB')
def audio(p):
    sr=44100;n=int(DUR*sr);o=np.zeros(n+sr,np.float32);rg=np.random.default_rng(3);x=np.arange(n)/sr
    def ad(s,t,g=1):
        a=int(t*sr);s=s[:max(0,len(o)-a)];o[a:a+len(s)]+=s*g
    b,a=butter(2,[260/22050,1500/22050],'band');w=lfilter(b,a,rg.standard_normal(n));ad(w*(.6+.4*np.sin(x*.7)),0,.05)
    def pad(fr,t0,d_,g):
        y=np.arange(int(d_*sr))/sr;e=np.minimum(1,y/.9)*np.minimum(1,(d_-y)/1.0);ad(sum(np.sin(2*np.pi*f*y+np.sin(y*1.1+i)*.6)+.3*np.sin(4*np.pi*f*y) for i,f in enumerate(fr))*e,t0,g)
    pad([110,164.8,220,261.6],0,on+.8,.020);pad([87.3,130.8,174.6,261.6,329.6],on-.3,cut3-on+1.4,.028);pad([130.8,196,261.6,329.6,392],cut3-.4,DUR-cut3+.6,.026)
    def key(f,t0,g=.10):
        y=np.arange(int(2.4*sr))/sr;ad((np.sin(2*np.pi*f*y)+.4*np.sin(4*np.pi*f*y)*np.exp(-y*3)+.12*np.sin(6*np.pi*f*y)*np.exp(-y*6))*np.exp(-y*2.1)*np.minimum(1,y/.004),t0,g)
    for i,f in enumerate([440,523.3,659.3,587.3]):key(f,.2+i*.85,.07)
    for i,f in enumerate([349.2,440,523.3,659.3,880]):key(f,on+i*.13,.09)
    for i,f in enumerate([523.3,659.3,784,1046.5]):key(f,cut3+i*.16,.07)
    y=np.arange(int(.05*sr))/sr;ad(rg.standard_normal(len(y))*np.exp(-y*120),on,.35)
    y=np.arange(int(.5*sr))/sr;ad(np.sin(2*np.pi*np.cumsum(120*np.exp(-y*7)+42)/sr)*np.exp(-y*8),pin+.34,.6);key(1318.5,pin+.36,.10);key(1975.5,pin+.42,.05)
    m=int(.4*sr);
    for c in(cut1,cut2,cut3):ad(rg.standard_normal(m)*np.hanning(m),c-.2,.05)
    o=o[:n]
    for s0,v in zip(st,vo):
        v=resample_poly(v,147,80).astype(np.float32);v*=.17/np.sqrt(np.mean(v**2));i=int(s0*sr);v=v[:n-i];o[i:i+len(v)]+=v
    o*=np.clip((DUR-x)/.7,0,1);o=np.tanh(o*1.45)*.93;wf=wave.open(p,'wb');wf.setnchannels(1);wf.setsampwidth(2);wf.setframerate(sr);wf.writeframes((o*32767).astype(np.int16).tobytes());wf.close()
mode=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    W,H=(432,768) if mode=='pre' else (720,1280);g=b.new_page(viewport={'width':W,'height':H});g.on('pageerror',lambda e:print('E',e));g.on('console',lambda m:print('C',m.text[:600]) if m.type=='error' else None)
    g.goto('file:///home/claude/valley/valley.html?film=1');g.wait_for_function('window.READY',timeout=170000);g.evaluate(f'V.resize({W},{H})')
    grab=lambda t:(g.evaluate(JS.replace('(t)=>{','()=>{const t=%f;'%t,1)),Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=96))))[1]
    if mode=='pre':
        ts=[.9,cut1-.3,cut1+.8,cut2-.2,on-.15,on+.6,pin+1.0,cut3-.1,cut3+.9,DUR-.3];sh=Image.new('RGB',(5*400,2*711))
        for i,t in enumerate(ts):sh.paste(over(grab(t).resize((1080,1920)),t).resize((400,711)),((i%5)*400,(i//5)*711))
        sh.save('pre.jpg')
    else:
        os.makedirs('fr',exist_ok=True)
        for i in range(int(DUR*FPS)):
            f=f'fr/{i:04d}.jpg'
            if not os.path.exists(f):grab(i/FPS).save(f,quality=95)
        audio('a.wav');pr=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-framerate',str(FPS),'-i','-','-i','a.wav','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart','sample.mp4'],stdin=subprocess.PIPE)
        for i in range(int(DUR*FPS)):pr.stdin.write(over(Image.open(f'fr/{i:04d}.jpg').resize((1080,1920),Image.LANCZOS),i/FPS).tobytes())
        pr.stdin.close();pr.wait();print('DONE')
    b.close()
