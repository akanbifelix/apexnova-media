// ===== ApexNova story reel core =====
const W=1080,H=1920;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const eo=t=>1-Math.pow(1-clamp(t),3);
const eb=t=>{t=clamp(t);const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const lerp=(a,b,t)=>a+(b-a)*t;
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const bump=(t,a,d)=>{const u=clamp((t-a)/d);return Math.sin(Math.PI*u)};
const VOLT='#e7fd2e',ABYSS='#001820',TEAL='#003c4e',PERI='#7185a9',FROST='#eef3f6',RED='#ff4848',INK='#0b1417';
const f1=n=>(Math.round(n*10)/10);

// ---------- character ----------
// angles are forward-positive degrees (0 = hanging down, 90 = pointing forward, 180 = straight up)
function ada(o){
  const {x=0,y=0,s=1,f=1,aA=0,aB=0,lA=0,lB=0,lean=0,tilt=0,eyes='open',mouth='smile',brow=0,look=0,eye=0,blush=0,sweat=0,
         hoodie=VOLT,pants='#12323d',skin='#b9825a',hair='#1b1311',shadow=1,tear=0}=o;
  const arm=(a,xx,col)=>`<g transform="translate(${xx},-150) rotate(${-a})"><rect x="-17" y="-14" width="34" height="140" rx="17" fill="${col}"/><circle cy="134" r="21" fill="${skin}"/></g>`;
  const leg=(l,xx)=>`<g transform="translate(${xx},-6) rotate(${-l})"><rect x="-21" y="-6" width="42" height="158" rx="21" fill="${pants}"/><ellipse cx="14" cy="158" rx="36" ry="17" fill="#f4f7f8"/><rect x="-22" y="146" width="44" height="9" fill="#0000001c"/></g>`;
  const off=look*10+6;
  let E='';
  const ex=[-22+off,22+off];
  for(const k of ex){
    if(eyes==='open')E+=`<ellipse cx="${k}" cy="-2" rx="13" ry="15" fill="#fff"/><circle cx="${k+eye*5}" cy="-1" r="7" fill="#1b1311"/>`;
    else if(eyes==='wide')E+=`<ellipse cx="${k}" cy="-2" rx="17" ry="20" fill="#fff"/><circle cx="${k+eye*5}" cy="-1" r="4.5" fill="#1b1311"/>`;
    else if(eyes==='closed')E+=`<path d="M${k-12},0 Q${k},11 ${k+12},0" stroke="#1b1311" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    else if(eyes==='happy')E+=`<path d="M${k-12},5 Q${k},-8 ${k+12},5" stroke="#1b1311" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    else if(eyes==='squint')E+=`<ellipse cx="${k}" cy="0" rx="13" ry="5.5" fill="#fff"/><circle cx="${k+eye*5}" cy="0" r="4.5" fill="#1b1311"/>`;
    else if(eyes==='x')E+=`<path d="M${k-10},-10 L${k+10},10 M${k+10},-10 L${k-10},10" stroke="#1b1311" stroke-width="5" stroke-linecap="round"/>`;
  }
  const bl=ex.map((k,i)=>`<line x1="${k+(i?-14:-14)}" y1="${-30+(i?brow*-8:brow*-8)}" x2="${k+(i?14:14)}" y2="${-30}" stroke="#1b1311" stroke-width="6" stroke-linecap="round" transform="rotate(0)"/>`).join('');
  // brows: brow>0 angry (inner ends down), brow<0 worried (inner ends up)
  const bL=`<line x1="${ex[0]-14}" y1="-32" x2="${ex[0]+13}" y2="${-32+brow*9}" stroke="#1b1311" stroke-width="6" stroke-linecap="round"/>`;
  const bR=`<line x1="${ex[1]+14}" y1="-32" x2="${ex[1]-13}" y2="${-32+brow*9}" stroke="#1b1311" stroke-width="6" stroke-linecap="round"/>`;
  const mx=off, my=32;
  let M='';
  if(mouth==='smile')M=`<path d="M${mx-18},${my-4} Q${mx},${my+18} ${mx+18},${my-4}" stroke="#3a1f1a" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  else if(mouth==='grin')M=`<path d="M${mx-24},${my-6} Q${mx},${my+30} ${mx+24},${my-6} Z" fill="#3a1f1a"/><path d="M${mx-20},${my-5} L${mx+20},${my-5} L${mx+17},${my+3} L${mx-17},${my+3}Z" fill="#fff"/>`;
  else if(mouth==='o')M=`<ellipse cx="${mx}" cy="${my+4}" rx="11" ry="14" fill="#3a1f1a"/>`;
  else if(mouth==='scream')M=`<ellipse cx="${mx}" cy="${my+8}" rx="23" ry="29" fill="#3a1f1a"/><ellipse cx="${mx}" cy="${my+22}" rx="14" ry="9" fill="#e0707a"/>`;
  else if(mouth==='flat')M=`<line x1="${mx-14}" y1="${my+4}" x2="${mx+14}" y2="${my+4}" stroke="#3a1f1a" stroke-width="6" stroke-linecap="round"/>`;
  else if(mouth==='worry')M=`<path d="M${mx-17},${my+12} Q${mx},${my-4} ${mx+17},${my+12}" stroke="#3a1f1a" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  else if(mouth==='bleh')M=`<path d="M${mx-18},${my} Q${mx},${my+10} ${mx+18},${my}" stroke="#3a1f1a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${mx-6},${my+6} q2,26 14,22 q10,-2 6,-24Z" fill="#e0707a"/>`;
  const B=blush>0?ex.map(k=>`<ellipse cx="${k+(k<off?-8:8)}" cy="20" rx="14" ry="9" fill="#e0505a" opacity="${blush*0.6}"/>`).join(''):'';
  const SW=sweat>0?`<path d="M-66,${-30+sweat*14} q-10,18 0,26 q10,-8 0,-26Z" fill="#8fd6ff" opacity="${clamp(sweat*2)}"/>`:'';
  const TR=tear>0?`<path d="M${ex[0]-2},18 q-7,18 0,24 q8,-6 0,-24Z" fill="#8fd6ff" opacity="${tear}"/><path d="M${ex[1]+2},18 q-7,18 0,24 q8,-6 0,-24Z" fill="#8fd6ff" opacity="${tear}"/>`:'';
  const head=`<g transform="translate(0,-262) rotate(${-tilt})">
    <circle cx="-4" cy="-84" r="31" fill="${hair}"/><circle cy="-6" r="69" fill="${hair}"/>
    <circle r="58" fill="${skin}"/>
    <path d="M-60,-6 Q-52,-64 2,-66 Q54,-62 60,-4 Q38,-40 -2,-42 Q-40,-40 -60,-6Z" fill="${hair}"/>
    ${B}${E}${bL}${bR}${M}${TR}${SW}</g>`;
  const torso=`<rect x="-62" y="-196" width="124" height="208" rx="54" fill="${hoodie}"/>
    <ellipse cx="0" cy="-190" rx="46" ry="16" fill="#00000026"/>
    <rect x="-34" y="-86" width="68" height="46" rx="14" fill="#0000001c"/>
    <line x1="-12" y1="-178" x2="-14" y2="-130" stroke="#fff" stroke-width="5" stroke-linecap="round"/><line x1="12" y1="-178" x2="14" y2="-130" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
  const sh=shadow?`<ellipse cx="0" cy="${160+0}" rx="130" ry="20" fill="#000" opacity=".35"/>`:'';
  return `<g transform="translate(${x},${y}) scale(${s*f},${s})">${sh}${leg(lB,-24)}${leg(lA,24)}<g transform="rotate(${-lean})">${arm(aB,-50,hoodie==='#e7fd2e'?'#c9dd22':hoodie)}${torso}${head}${arm(aA,50,hoodie)}</g></g>`;
}

// ---------- small helpers ----------
const rect=(x,y,w,h,fill,rx=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const txt=(x,y,s,size,fill,font='InterK',anchor='middle',extra='')=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" ${extra}>${s}</text>`;
const logo=(x,y,sc=1)=>`<g transform="translate(${x},${y}) scale(${sc})"><polygon points="0,0 22,38 -22,38" fill="${VOLT}"/><polygon points="0,0 22,38 0,30" fill="#b9cc19"/></g>`;
function brandBar(){return `<g>${logo(96,1818,0.8)}${txt(128,1846,'APEXNOVA',30,FROST,'InterK','start','letter-spacing="2"')}${txt(1010,1846,'@apexnova_felix',28,PERI,'InterB','end')}</g>`}
function defsBase(){return `<defs>
 <radialGradient id="gl1" cx="12%" cy="5%" r="75%"><stop offset="0" stop-color="#005a74" stop-opacity=".95"/><stop offset="1" stop-color="#001820" stop-opacity="0"/></radialGradient>
 <radialGradient id="gl2" cx="95%" cy="98%" r="60%"><stop offset="0" stop-color="${VOLT}" stop-opacity=".16"/><stop offset="1" stop-color="${VOLT}" stop-opacity="0"/></radialGradient>
 <pattern id="dots" width="48" height="48" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="2" fill="#2a3f4f"/></pattern>
 <linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3a0"/><stop offset="1" stop-color="#e59a3a"/></linearGradient>
 <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#021c27"/><stop offset="1" stop-color="#0a3445"/></linearGradient>
 <linearGradient id="vsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
</defs>`}
const bgBrand=()=>`${rect(0,0,W,H,ABYSS)}${rect(0,0,W,H,'url(#gl1)')}${rect(0,0,W,H,'url(#gl2)')}${rect(0,0,W,H,'url(#dots)','0','opacity=".55"')}`;

// ---------- captions ----------
function capAt(list,t){
  for(const c of list){ if(t>=c[0]&&t<c[1]) return {text:c[2],dt:t-c[0]}; }
  return null;
}

// ---------- pivot (kinetic words) ----------
const _cv=document.createElement('canvas').getContext('2d');
function tw(str,size){_cv.font=size+'px Anton';return _cv.measureText(str).width}
function pivotScene(t){
  const n=SP.pivot.length; let i=0; for(let k=0;k<n;k++){if(t>=SP.ptimes[k])i=k;} const dt=t-SP.ptimes[i];
  const word=SP.pivot[i]; const hl=SP.hl.includes(i);
  const size=Math.min(300,100*900/tw(word,100));const wpx=tw(word,size);
  const sc=lerp(1.3,1,eo(dt/0.18)); const rot=(i%2?1:-1)*lerp(4,0,eo(dt/0.2));
  let s=defsBase()+rect(0,0,W,H,'#000')+rect(0,0,W,H,'url(#gl1)','0','opacity=".5"');
  // moving grid lines
  const gy=((t*220)%120);
  for(let k=-1;k<18;k++)s+=`<line x1="0" y1="${k*120+gy}" x2="${W}" y2="${k*120+gy}" stroke="#0e2a36" stroke-width="2"/>`;
  s+=txt(540,640,SP.label||'THE REAL PROBLEM',38,PERI,'InterK','middle','letter-spacing="8"');
  if(hl)s+=`<rect x="${540-wpx/2-26}" y="${1010-size*0.9}" width="${wpx+52}" height="${size*1.14}" rx="12" fill="${VOLT}" transform="rotate(${rot} 540 960) translate(0,${0})" opacity="${eo(dt/0.12)}"/>`;
  s+=`<g transform="translate(540,960) rotate(${rot}) scale(${sc}) translate(-540,-960)">${txt(540,1010,word,size,hl?INK:'#fff','Anton','middle')}</g>`;
  // progress dots
  for(let k=0;k<n;k++)s+=`<circle cx="${540+(k-(n-1)/2)*34}" cy="1280" r="9" fill="${k<=i?VOLT:'#1e3a47'}"/>`;
  s+=brandBar();
  return s;
}

// ---------- phone / biz scene ----------
function mockSite(t,scroll){
  // a clean modern homepage, 512 x ~1500, drawn in screen coords
  let s=rect(0,0,512,1800,'#06222c');
  s+=rect(0,0,512,1800,'url(#gl1)','0','opacity=".7"');
  s+=`${logo(44,34,0.75)}${txt(76,62,'YourBrand',30,FROST,'InterK','start')}${rect(402,28,84,40,'#0000',20,'stroke="#3b6577" stroke-width="2"')}${txt(444,56,'Menu',20,FROST,'InterB')}`;
  s+=txt(40,190,'Customers find you.',60,FROST,'InterK','start');
  s+=txt(40,258,'Then they',60,FROST,'InterK','start');
  s+=txt(40,326,'book you.',60,VOLT,'InterK','start');
  s+=txt(40,384,'Fast, clear and made to get calls.',24,PERI,'InterB','start');
  s+=rect(40,420,200,64,VOLT,32)+txt(140,462,'Book now',26,INK)+rect(256,420,200,64,'#0000',32,'stroke="#3b6577" stroke-width="3"')+txt(356,462,'Call us',26,FROST);
  s+=txt(40,556,'4.9',44,FROST,'InterK','start')+txt(122,556,'★★★★★',34,VOLT,'InterB','start')+txt(40,590,'120+ happy customers',22,PERI,'InterB','start');
  const card=(y,ttl,sub)=>rect(40,y,432,150,'#0c3341',26,'stroke="#1f5266" stroke-width="2"')+rect(64,y+30,60,60,VOLT,18)+txt(160,y+62,ttl,32,FROST,'InterK','start')+txt(160,y+98,sub,22,PERI,'InterB','start')+txt(436,y+85,'→',40,VOLT,'InterK','end');
  s+=card(650,'Service one','Clear and simple');s+=card(820,'Service two','Priced upfront');s+=card(990,'Service three','Booked in a tap');
  s+=rect(40,1180,432,210,VOLT,30)+txt(256,1262,'Get your free quote',34,INK)+txt(256,1316,'Reply in minutes',24,'#334')+
     `<polygon points="256,1140 270,1170 242,1170" fill="none"/>`;
  return `<g transform="translate(0,${-scroll})">${s}</g>`;
}
function problemScreen(state,t){
  let s='';
  if(state==='confusing'){
    s+=rect(0,0,512,1072,'#e9e4d6');
    const cols=['#ff6aa2','#ffb02e','#2f8bff','#35c76f','#b46bff','#ff5b3d'];
    for(let k=0;k<14;k++){const x=(k*97)%380,y=(k*131)%900+60;s+=rect(x,y,150,60+(k%3)*26,cols[k%6],8,`transform="rotate(${((k*13)%20)-10} ${x+70} ${y+30})" opacity=".92"`)}
    ['BUY NOW','CLICK','SALE!!','NEW!!','HERE','OK?'].forEach((w,k)=>{s+=txt(60+(k%2)*270,150+k*150,w,40+(k%3)*10,'#111','Anton','start',`transform="rotate(${k%2?6:-8} 200 ${150+k*150})"`)});
    const p=eb(seg(t,0.2,0.8)); s+=`<g transform="translate(256,520) scale(${p})"><circle r="120" fill="#001820" stroke="${VOLT}" stroke-width="8"/>${txt(0,52,'?',160,VOLT,'Anton')}</g>`;
    const tapT=seg(t,1.6,2.2); const bx=lerp(256,60,eo(seg(t,1.4,1.9))), by=lerp(520,60,eo(seg(t,1.4,1.9)));
    if(t>1.4)s+=`<circle cx="${bx}" cy="${by}" r="${26+bump(t,1.9,0.3)*18}" fill="#fff" opacity=".85"/><text x="${bx}" y="${by+14}" font-size="38" text-anchor="middle" font-family="InterK" fill="#111">‹</text>`;
    if(t>2.1)s+=`<rect x="0" y="0" width="512" height="1072" fill="#001820" opacity="${eo(seg(t,2.1,2.5))*0.9}"/>${txt(256,540,'They left.',74,RED,'Anton','middle',`opacity="${eo(seg(t,2.3,2.6))}"`)}`;
  } else if(state==='slow'){
    s+=rect(0,0,512,1072,'#0a141a');
    const secs=Math.min(8.4,t*3.2); const left=t>2.1;
    s+=`<g transform="translate(256,430) rotate(${t*320})"><circle r="92" fill="none" stroke="#1e3a47" stroke-width="18"/><path d="M0,-92 A92,92 0 0 1 92,0" fill="none" stroke="${left?RED:VOLT}" stroke-width="18" stroke-linecap="round"/></g>`;
    s+=txt(256,640,f1(secs).toFixed(1)+'s',120,left?RED:FROST,'Anton');
    s+=txt(256,712,left?'Too slow.':'Still loading...',36,PERI,'InterB');
    s+=rect(70,790,372,18,'#1e3a47',9)+rect(70,790,372*0.12,18,left?RED:VOLT,9);
    if(left){const o=eo(seg(t,2.1,2.5));s+=`<rect width="512" height="1072" fill="#001820" opacity="${o*0.8}"/>${txt(256,560,'They left.',74,RED,'Anton','middle',`opacity="${o}"`)}`}
  } else if(state==='lost'){
    s+=rect(0,0,512,1072,'#f3f5f7');
    s+=rect(24,30,464,70,'#fff',35,'stroke="#d3dae0" stroke-width="3"')+txt(60,76,'best caterer near me'.slice(0,Math.floor(t*14)+1),28,'#333','InterB','start');
    const res=(y,n,fade)=>`<g opacity="${fade}">${rect(24,y,464,150,'#fff',20,'stroke="#e1e6ea" stroke-width="2"')}${rect(44,y+24,50,50,'#cfd8de',12)}${txt(112,y+50,n,28,'#1a3c9c','InterK','start')}${txt(112,y+88,'★★★★★  4.8',24,'#d28a00','InterB','start')}${rect(44,y+104,260,14,'#e7ecef',7)}</g>`;
    s+=res(150,'Rival Catering',eo(seg(t,0.8,1.1)))+res(330,'City Kitchen',eo(seg(t,1.1,1.4)))+res(510,'Taste Hub',eo(seg(t,1.4,1.7)));
    const g=eo(seg(t,1.9,2.3));
    s+=`<g opacity="${g}"><rect x="24" y="700" width="464" height="150" rx="20" fill="none" stroke="${RED}" stroke-width="5" stroke-dasharray="14 12"/>${txt(256,760,'YOUR BUSINESS',34,RED,'InterK')}${txt(256,808,'not found',28,'#888','InterB')}</g>`;
  } else if(state==='notif'){
    s+=rect(0,0,512,1072,'#030a10');
    s+=rect(0,0,512,1072,'url(#gl1)','0','opacity=".5"');
    s+=txt(256,300,'3:00',190,FROST,'InterK','middle','opacity=".92"');
    s+=txt(256,360,'Saturday 3:00 AM',28,PERI,'InterB');
    s+=`<g transform="translate(256,520)"><path d="M-30,-40 a44,44 0 1 0 60,60 a54,54 0 0 1 -60,-60Z" fill="#cfe2ff"/></g>`;
    s+=txt(256,720,'No new messages',32,'#3b5668','InterB');
    s+=txt(330+Math.sin(t*3)*10,470-t*20,'z',50,PERI,'InterK')+txt(380+Math.sin(t*3+1)*10,420-t*26,'Z',70,PERI,'InterK');
  } else if(state==='old'){
    s+=rect(0,0,512,1072,'#c0c0c0');
    s+=rect(0,0,512,90,'#000080')+txt(256,62,'MY BUSINESS - HOME',32,'#fff','InterK');
    s+=txt(256,200,'Welcome to my',46,'#0000ee','InterK','middle','text-decoration="underline"')+txt(256,260,'WEBSITE!!!',60,'#0000ee','InterK');
    s+=rect(60,310,392,70,'#ffee00',0)+`<g>${[0,1,2,3,4,5,6,7,8,9,10,11].map(k=>`<polygon points="${60+k*34},380 ${80+k*34},310 ${100+k*34},310 ${80+k*34},380" fill="#000" opacity=".85"/>`).join('')}</g>`+rect(70,322,372,46,'#ffee00')+txt(256,358,'UNDER CONSTRUCTION',28,'#000','InterK');
    s+=txt(256,470,'Best viewed in Internet Explorer 6',24,'#222','InterB')+txt(256,540,'Visitors: 000127',32,'#006600','InterK');
    s+=rect(120,600,272,60,'#c0c0c0',0,'stroke="#fff" stroke-width="4"')+txt(256,642,'Click here',28,'#00e','InterB','middle','text-decoration="underline"');
    s+=txt(256,780,'Last updated: 2009',24,'#555','InterB');
    const bx=lerp(256,60,eo(seg(t,1.4,1.9)));
    if(t>1.4)s+=`<circle cx="${lerp(256,60,eo(seg(t,1.4,1.9)))}" cy="${lerp(700,60,eo(seg(t,1.4,1.9)))}" r="${26+bump(t,1.9,0.3)*18}" fill="#fff" opacity=".85"/>`;
    if(t>2.1){const o=eo(seg(t,2.1,2.5));s+=`<rect width="512" height="1072" fill="#001820" opacity="${o*0.85}"/>${txt(256,560,'They left.',74,RED,'Anton','middle',`opacity="${o}"`)}`}
  }
  return s;
}
function bizScene(t){
  const SW=2.7; // problem -> fix switch time
  const wob=Math.sin(t*2.2)*1.2;
  let s=defsBase()+bgBrand();
  const swap=eo(seg(t,SW,SW+0.5));
  const px=260,py=300;
  s+=`<g transform="rotate(${wob} 540 860)">`;
  s+=rect(px-10,py-10,580,1140,'#000',84,'opacity=".4"');
  s+=rect(px,py,560,1120,'#0a0f12',78,'stroke="#31454f" stroke-width="4"');
  s+=`<clipPath id="scr"><rect x="0" y="0" width="512" height="1072" rx="56"/></clipPath>`;
  s+=`<g clip-path="url(#scr)" transform="translate(${px+24},${py+24})">`;
  s+=`<g transform="translate(${-512*swap},0)">${problemScreen(SP.state,Math.min(t,SW+0.4))}</g>`;
  s+=`<g transform="translate(${512*(1-swap)},0)">${mockSite(t,eo(seg(t,SW+0.6,5.4))*330)}</g>`;
  s+=`</g>`;
  s+=rect(px+210,py+14,140,16,'#0a0f12',8);
  s+=`</g>`;
  // chips after swap
  const chips=[['New enquiry',3.4,20,940],['Booking confirmed',3.9,610,1090],['Call from a customer',4.4,20,1240]];
  chips.forEach(([ttl,t0,x,y],i)=>{
    const p=eb(seg(t,t0,t0+0.35)); if(p<=0)return;
    s+=`<g transform="translate(${x},${y}) scale(${p})" style="transform-origin:center"><g transform="translate(0,${(1-p)*30})">${rect(0,0,440,96,VOLT,48,'stroke="#fff" stroke-width="0"')}<circle cx="52" cy="48" r="26" fill="${INK}"/>${txt(52,60,'✓',34,VOLT,'InterK')}${txt(96,60,ttl,30,INK,'InterK','start')}</g></g>`;
  });
  // fix label
  s+=brandBar();
  return s;
}

// ---------- CTA ----------
function ctaScene(t){
  let s=defsBase()+bgBrand();
  const pop=(a,d=0.35)=>eb(seg(t,a,a+d));
  // kicker
  const k=pop(0.15); s+=`<g transform="translate(540,200) scale(${k})">${rect(-250,-38,500,76,'#0000',38,`stroke="${VOLT}" stroke-width="4"`)}${txt(0,12,'FOR BUSINESS OWNERS',28,VOLT,'InterK','middle','letter-spacing="3"')}</g>`;
  const h1=pop(0.3), h2=pop(0.55,0.4);
  s+=`<g transform="translate(540,390) scale(${h1})">${txt(0,0,'FREE HOMEPAGE',170,FROST,'Anton')}</g>`;
  s+=`<g transform="translate(540,740) scale(${h2})"><rect x="-340" y="-290" width="680" height="330" rx="18" fill="${VOLT}"/>${txt(0,-10,'DEMO',330,INK,'Anton')}</g>`;
  s+=`<g opacity="${eo(seg(t,0.9,1.2))}">${txt(540,850,'A free preview of your new website.',38,FROST,'InterB')}${txt(540,900,'No payment. No catch.',38,PERI,'InterB')}</g>`;
  // comment box
  const by=1024, o=eo(seg(t,1.0,1.4));
  s+=`<g opacity="${o}" transform="translate(0,${(1-o)*30})">${rect(60,by,960,104,'#0e2a34',52,'stroke="#2c5163" stroke-width="3"')}<circle cx="122" cy="${by+52}" r="30" fill="${INK}"/>${logo(122,by+36,0.6)}`;
  const typed='DEMO'.slice(0,Math.max(0,Math.min(4,Math.floor((t-1.5)/0.28)+1)));
  const sent=t>2.35;
  s+=txt(182,by+68,sent?'':(typed||'Add a comment...'),40,typed?FROST:'#5a7482','InterB','start')+(typed&&!sent&&Math.floor(t*3)%2?rect(184+typed.length*29,by+30,4,44,VOLT):'');
  s+=`<circle cx="966" cy="${by+52}" r="34" fill="${sent?VOLT:(typed.length==4?VOLT:'#1d4152')}"/>${txt(966,by+66,'↑',44,sent?INK:(typed.length==4?INK:PERI),'InterK')}</g>`;
  s+=`<g transform="translate(60,${by-8})"></g>`;
  // label
  s+=`<g opacity="${eo(seg(t,1.0,1.3))}"><text x="60" y="${by-26}" font-family="InterK" font-size="36" fill="${VOLT}" letter-spacing="5">COMMENT <tspan fill="${FROST}">DEMO</tspan></text>${txt(960,by-26,'↓',44,VOLT,'InterK','end')}</g>`;
  // posted comment
  if(t>2.4){const p2=eb(seg(t,2.4,2.8));s+=`<g transform="translate(60,${by+150})" opacity="${clamp(p2*2)}"><circle cx="42" cy="42" r="30" fill="${INK}"/>${logo(42,26,0.6)}${txt(100,34,'you',26,PERI,'InterB','start')}${txt(100,80,'DEMO',46,FROST,'InterK','start')}<g transform="translate(500,44) scale(${0.8+bump(t,2.9,0.35)*0.4})"><path d="M0,16 C-34,-14 -56,20 0,56 C56,20 34,-14 0,16Z" fill="${RED}" transform="translate(0,-26)"/></g></g>`;}
  if(t>3.1){const p=eb(seg(t,3.1,3.5));s+=`<g transform="translate(60,${by+300}) scale(${p})" style="transform-origin:left"><rect width="480" height="150" rx="40" fill="${VOLT}"/><polygon points="40,150 70,150 40,180" fill="${VOLT}"/>${txt(34,62,'I just sent you',34,INK,'InterK','start')}${txt(34,108,'a message. Check your DMs',30,INK,'InterK','start')}</g>`;}
  // sticker
  const sp=eb(seg(t,0.8,1.4)); s+=`<image href="${STICKER}" x="${1080-640+(1-sp)*200}" y="${1180}" width="640" height="${640*STK_R}" opacity="${clamp(sp)}"/>`;
  s+=`<g opacity="${eo(seg(t,3.6,4))}">${txt(60,1780,'apexnova.online',38,VOLT,'InterK','start')}${txt(60,1830,'@apexnova_felix',30,PERI,'InterB','start')}</g>`;
  return s;
}

// ---------- main ----------
function R(t){
  let svg='',cap=null;
  if(t<T_PIV){svg=SC[SP.id](t);cap=capAt(SP.caps,t);}
  else if(t<T_BIZ){svg=pivotScene(t-T_PIV);}
  else if(t<T_CTA){svg=bizScene(t-T_BIZ);cap=capAt(SP.bcaps,t-T_BIZ);}
  else svg=ctaScene(t-T_CTA);
  // whip flash at section starts
  let fl=0;for(const b of [T_PIV,T_BIZ,T_CTA]){const d=t-b;if(d>=0&&d<0.14)fl=Math.max(fl,0.55*(1-d/0.14));}
  const flash=fl>0?`<rect width="${W}" height="${H}" fill="#fff" opacity="${fl}"/>`:'';
  document.getElementById('stage').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${svg}${flash}</svg>`;
  const c=document.getElementById('cap');
  if(cap){const k=eb(cap.dt/0.22);c.innerHTML=cap.text;c.style.opacity=clamp(cap.dt/0.08);c.style.transform=`scale(${0.82+0.18*k})`;}
  else c.style.opacity=0;
}
