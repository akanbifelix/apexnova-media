"""Chat POV reel engine. Usage: python3 chatreel.py spec.json out.mp4 [preview_seconds ...]"""
import sys, json, math, os, wave, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS = 1080, 1920, 30
ABYSS=(0,24,32); TEAL=(0,60,78); PERI=(113,133,169); FROST=(238,243,246); VOLT=(231,253,46); INK=(11,20,23)
A=os.path.dirname(os.path.abspath(__file__))+'/assets/'
ANTON=A+'anton.woff'; INTERB='/usr/share/fonts/opentype/inter/Inter-Bold.otf'; INTERK='/usr/share/fonts/opentype/inter/Inter-Black.otf'
_fc={}
def F(p,s):
    s=int(s)
    if (p,s) not in _fc: _fc[(p,s)]=ImageFont.truetype(p,s)
    return _fc[(p,s)]
def clamp(t): return max(0.0,min(1.0,t))
def eo(t): t=clamp(t); return 1-(1-t)**3
def eb(t): t=clamp(t); c=1.7; return 1+(c+1)*(t-1)**3+c*(t-1)**2
SP=json.load(open(sys.argv[1])); OUT=sys.argv[2]; PREV=[float(x) for x in sys.argv[3:]]
# ---------- layout ----------
PX,PY,MAXW,LH=38,28,680,68
def wrap(text,font,maxw):
    words=text.split(); lines=[]; cur=''
    for w in words:
        t=(cur+' '+w).strip()
        if font.getlength(t)<=maxw: cur=t
        else: lines.append(cur); cur=w
    lines.append(cur); return lines
MF=F(INTERB,54)
msgs=[]; y=30; t=0.9
for m in SP['chat']:
    lines=wrap(m['t'],MF,MAXW); w=int(max(MF.getlength(l) for l in lines))+2*PX; h=len(lines)*LH+2*PY
    inc=m['who']=='them'
    ts=t if inc else None
    tm=t+0.95 if inc else t+0.4
    msgs.append(dict(lines=lines,w=w,h=h,y=y,inc=inc,ts=ts,tm=tm,pause=m.get('pause',0)))
    y+=h+22; t=tm+(1.0 if inc else 1.05)+m.get('pause',0)
t_fix=t+0.5; ITEMS=SP['fix']; t_c=t_fix+0.7+0.65*len(ITEMS)+1.3; DUR=t_c+3.8
NF=int(DUR*FPS)
CH_Y0,CH_H=720,860
offs=[max(0,m['y']+m['h']+40-CH_H) for m in msgs]
def offset(tt):
    off=0
    for k,m in enumerate(msgs):
        st=m['ts'] if m['ts'] is not None else m['tm']
        if tt>=st:
            prev=offs[k-1] if k else 0
            off=prev+(offs[k]-prev)*eo((tt-st)/0.45)
    return off
# ---------- static layers ----------
def make_bg():
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    base=np.zeros((H,W,3),np.float32); base[:]=ABYSS
    g1=np.exp(-(((xx-120)/700)**2+((yy-100)/600)**2)); base+=g1[...,None]*np.array([0,60,78],np.float32)*0.9
    g2=np.exp(-(((xx-1000)/600)**2+((yy-1850)/600)**2)); base+=g2[...,None]*np.array([231,253,46],np.float32)*0.10
    dots=((xx%48<3)&(yy%48<3)); base[dots]+= np.array([40,55,70],np.float32)*0.8
    return Image.fromarray(np.clip(base,0,255).astype(np.uint8))
BG=make_bg()
PHOTO=Image.open(A+SP['photo']).convert('RGBA')
def sticker(im,hgt,stroke=14):
    im=im.crop(im.getbbox()); r=hgt/im.height; im=im.resize((int(im.width*r),hgt),Image.LANCZOS)
    pad=stroke+4; c=Image.new('RGBA',(im.width+2*pad,im.height+2*pad),(0,0,0,0)); c.paste(im,(pad,pad))
    al=c.split()[3].filter(ImageFilter.MaxFilter(stroke*2+1)); out=Image.new('RGBA',c.size,(0,0,0,0))
    out.paste(Image.new('RGBA',c.size,(231,253,46,255)),(0,0),al); out.alpha_composite(c); return out
STK=sticker(PHOTO,1080)
def bubble(m,scale=1.0):
    w,h=m['w'],m['h']; im=Image.new('RGBA',(w,h),(0,0,0,0)); d=ImageDraw.Draw(im)
    if m['inc']:
        d.rounded_rectangle((0,0,w-1,h-1),36,fill=(18,52,64,255),outline=(60,90,104,255),width=2,corners=(True,True,True,False)); col=FROST
    else:
        d.rounded_rectangle((0,0,w-1,h-1),36,fill=VOLT+(255,),corners=(True,True,False,True)); col=INK
    for i,l in enumerate(m['lines']): d.text((PX,PY+i*LH-2),l,font=MF,fill=col)
    if scale!=1.0:
        im=im.resize((max(2,int(w*scale)),max(2,int(h*scale))),Image.LANCZOS)
    return im
def typing(tt):
    w,h=170,92; im=Image.new('RGBA',(w,h),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rounded_rectangle((0,0,w-1,h-1),36,fill=(18,52,64,255),outline=(60,90,104,255),width=2,corners=(True,True,True,False))
    for i in range(3):
        by=h/2-abs(math.sin(tt*7-i*0.7))*14; d.ellipse((38+i*47-9,by-9,38+i*47+9,by+9),fill=PERI+(255,))
    return im
def chat_layer(tt):
    L=Image.new('RGBA',(W,CH_H),(0,0,0,0)); off=offset(tt)
    for m in msgs:
        if m['inc'] and m['ts'] is not None and m['ts']<=tt<m['tm']:
            L.alpha_composite(typing(tt),(70,int(m['y']-off)))
        if tt>=m['tm']:
            age=tt-m['tm']; s=0.8+0.2*eb(age/0.28) if age<0.28 else 1.0
            b=bubble(m,s); x=70 if m['inc'] else W-70-b.width
            yy=int(m['y']-off+(m['h']-b.height)); 
            if age<0.28: b.putalpha(b.split()[3].point(lambda v:int(v*clamp(age/0.12))))
            L.alpha_composite(b,(x,yy))
    # top fade
    a=np.array(L.split()[3],np.float32); fade=np.clip(np.arange(CH_H)/90,0,1)[:,None]; L.putalpha(Image.fromarray((a*fade).astype(np.uint8)))
    return L
def head(d,tt):
    d.rounded_rectangle((50,CH_Y0-130,W-50,CH_Y0-10),40,fill=(14,44,56,255),outline=(60,90,104,255),width=2)
    d.ellipse((80,CH_Y0-112,164,CH_Y0-28),fill=PERI+(255,)); d.text((122,CH_Y0-70),SP.get('friend','Mia')[0],font=F(INTERK,48),fill=ABYSS+(255,),anchor='mm')
    d.text((190,CH_Y0-98),SP.get('friend','Mia'),font=F(INTERK,40),fill=FROST+(255,))
    d.ellipse((192,CH_Y0-52,206,CH_Y0-38),fill=VOLT+(255,)); d.text((218,CH_Y0-58),'online',font=F(INTERB,28),fill=PERI+(255,))
def inputbar(d):
    y=CH_Y0+CH_H+30
    d.rounded_rectangle((50,y,W-190,y+100),50,fill=(14,44,56,255),outline=(60,90,104,255),width=2); d.text((92,y+50),'Message',font=F(INTERB,40),fill=PERI+(255,),anchor='lm')
    d.ellipse((W-170,y,W-70,y+100),fill=VOLT+(255,)); d.polygon([(W-138,y+28),(W-102,y+50),(W-138,y+72)],fill=INK+(255,))
def title(im,tt):
    k=eb(tt/0.35); a=clamp(tt/0.15)
    lay=Image.new('RGBA',(W,520),(0,0,0,0)); d=ImageDraw.Draw(lay)
    d.rounded_rectangle((70,40,70+190,40+70),35,fill=VOLT+(255,)); d.text((70+95,40+36),'POV',font=F(INTERK,40),fill=INK+(255,),anchor='mm')
    yy=150
    for line in SP['title']:
        x=70
        for wd in line.split():
            hl=wd.strip('.?!,') in SP['hl']; f=F(ANTON,128)
            d.text((x,yy),wd,font=f,fill=(VOLT if hl else FROST)+(255,)); x+=f.getlength(wd+' ')
        yy+=130
    if k<1:
        s=1.25-0.25*k; lay=lay.resize((int(W*s),int(520*s)),Image.LANCZOS).crop((0,0,W,520))
    lay.putalpha(lay.split()[3].point(lambda v:int(v*a))); im.alpha_composite(lay,(0,60))
def fixscene(im,tt):
    k=clamp((tt-t_fix)/0.5)
    if k<=0: return
    ko=1-clamp((tt-(t_c-0.1))/0.4)
    lay=Image.new('RGBA',(W,1100),(0,0,0,0)); d=ImageDraw.Draw(lay)
    d.text((70,0),'THE FIX',font=F(ANTON,190),fill=VOLT+(255,))
    d.text((74,250),SP.get('fixsub','What I change on your site'),font=F(INTERB,40),fill=PERI+(255,))
    for i,it in enumerate(ITEMS):
        ti=t_fix+0.7+0.65*i; a=eo((tt-ti)/0.35)
        if a<=0: continue
        y=380+i*210; xo=int((1-a)*220)
        d.rounded_rectangle((70+xo,y,W-70+xo,y+170),36,fill=(14,44,56,255),outline=VOLT+(255,),width=3)
        s=eb((tt-ti)/0.35); r=int(48*s)
        d.ellipse((120+xo-r+48,y+85-r,120+xo+r+48,y+85+r),fill=VOLT+(255,))
        if s>0.7: d.line([(98+xo+48-22+10,y+85),(98+xo+48+4,y+85+16),(98+xo+48+36,y+85-18)],fill=INK+(255,),width=11,joint='curve')
        d.text((240+xo,y+85),it,font=F(INTERK,52),fill=FROST+(255,),anchor='lm')
    lay.putalpha(lay.split()[3].point(lambda v:int(v*clamp(k)*ko))); im.alpha_composite(lay,(0,520+int((1-eo(k))*60)))
def cta(im,tt):
    k=clamp((tt-t_c)/0.5)
    if k<=0: return
    e=eb((tt-t_c)/0.6)
    st=STK; sx=W-st.width+40
    im.alpha_composite(st,(int(sx+(1-eo(k))*500),int(H-st.height+120+(1-e)*600)))
    lay=Image.new('RGBA',(W,900),(0,0,0,0)); d=ImageDraw.Draw(lay); yy=20
    for line in SP['cta'][0]:
        x=70
        for wd in line.split():
            hl=wd in SP['cta'][1]; f=F(ANTON,150)
            d.text((x,yy),wd,font=f,fill=(VOLT if hl else FROST)+(255,)); x+=f.getlength(wd+' ')
        yy+=150
    yy+=40; d.rounded_rectangle((70,yy+40,70+580,yy+40+140),70,fill=VOLT+(255,)); d.text((70+290,yy+40+72),'DM me '+SP['key'],font=F(ANTON,86),fill=INK+(255,),anchor='mm')
    d.text((74,yy+230),'Free quick review of your site',font=F(INTERB,40),fill=FROST+(255,))
    d.text((74,yy+290),'apexnova.online',font=F(INTERK,40),fill=VOLT+(255,))
    lay.putalpha(lay.split()[3].point(lambda v:int(v*k))); im.alpha_composite(lay,(int((1-eo(k))*-200),380))
def frame(i):
    tt=i/FPS; im=BG.copy().convert('RGBA')
    d=ImageDraw.Draw(im)
    if tt<t_c:
        ko=1-clamp((tt-t_fix)/0.4)
        if ko>0:
            lay=Image.new('RGBA',(W,H),(0,0,0,0)); ld=ImageDraw.Draw(lay); head(ld,tt); inputbar(ld)
            lay.alpha_composite(chat_layer(tt),(0,CH_Y0))
            lay.putalpha(lay.split()[3].point(lambda v:int(v*ko))); im.alpha_composite(lay)
        title_alpha=ko
        if title_alpha>0:
            t2=Image.new('RGBA',(W,H),(0,0,0,0)); title(t2,tt); t2.putalpha(t2.split()[3].point(lambda v:int(v*title_alpha))); im.alpha_composite(t2)
    fixscene(im,tt); cta(im,tt)
    d=ImageDraw.Draw(im); d.polygon([(70,1840),(94,1840),(82,1812)],fill=VOLT+(255,)); d.text((108,1838),'APEXNOVA',font=F(INTERK,30),fill=FROST+(255,),anchor='ls')
    if tt<t_c: d.text((W-70,1838),'@apexnova_felix',font=F(INTERB,30),fill=PERI+(255,),anchor='rs')
    return im.convert('RGB')
# ---------- audio ----------
def audio(path):
    sr=44100; n=int(DUR*sr)+sr; out=np.zeros(n,np.float32); rng=np.random.default_rng(3)
    def add(s,t0,g=1.0):
        a=int(t0*sr); s=s[:max(0,n-a)]; out[a:a+len(s)]+=s*g
    def tone(f0,f1,d,decay=18):
        x=np.arange(int(d*sr))/sr; f=f0+(f1-f0)*x/d; return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-x*decay)
    def noise(d,decay=30): x=np.arange(int(d*sr))/sr; return rng.standard_normal(len(x)).astype(np.float32)*np.exp(-x*decay)
    bpm=98; beat=60/bpm
    for b in range(int(DUR/beat)+1):
        t0=b*beat
        add(tone(120,45,0.22,14),t0,0.55)
        add(noise(0.05,70),t0+beat/2,0.07)
        if b%2==1: add(noise(0.12,28),t0,0.10)
    notes=[220,262,330,392,330,262]
    for b in range(int(DUR/(beat/2))):
        add(tone(notes[b%6]*2,notes[b%6]*2,0.25,9)*0.5,b*beat/2,0.06)
    for m in msgs:
        if m['inc']:
            for j in range(4): add(noise(0.012,200),m['ts']+0.12*j,0.12)
            add(tone(520,780,0.09,30),m['tm'],0.35)
        else: add(tone(880,1320,0.09,30),m['tm'],0.35)
    x=np.arange(int(0.5*sr))/sr; w=noise(0.5,5)*np.sin(np.pi*x/0.5); add(w,t_fix-0.1,0.25)
    for i in range(len(ITEMS)):
        ti=t_fix+0.7+0.65*i; add((tone(1318,1318,0.5,7)+0.5*tone(1975,1975,0.5,9)),ti,0.28)
    add(tone(90,40,0.5,8),t_c,0.8); add(noise(0.4,10)*np.sin(np.pi*np.arange(int(.4*sr))/(.4*sr)),t_c-0.2,0.25)
    out=out[:int(DUR*sr)]; fade=np.clip((DUR-np.arange(len(out))/sr)/0.6,0,1); out*=fade
    out=np.tanh(out*1.6)*0.9
    wf=wave.open(path,'wb'); wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes((out*32767).astype(np.int16).tobytes()); wf.close()
if PREV:
    for p in PREV: frame(int(p*FPS)).save(f'/tmp/prev_{p}.jpg',quality=88)
    print('dur',DUR); sys.exit()
tmpv=OUT+'.v.mp4'; wav=OUT+'.wav'; audio(wav)
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p',tmpv],stdin=subprocess.PIPE)
for i in range(NF): p.stdin.write(np.asarray(frame(i)).tobytes())
p.stdin.close(); p.wait()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmpv,'-i',wav,'-c:v','copy','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',OUT])
os.remove(tmpv); os.remove(wav); print('done',OUT,round(DUR,1))
