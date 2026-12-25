// ===== skit scenes. each: (t, D, L) t = seconds in scene, D = scene length, L = lines [{s,e,who}] =====
const XR='#e2382f', XG='#1f8a4c', SNOW='#f4f9fb', GOLD='#ffd166';
const talk=(L,who,t)=>L.some(l=>l.who===who&&t>=l.s&&t<l.e)?Math.abs(Math.sin(t*13))*0.8+0.2:0;
const on=(L,i,t)=>L[i]&&t>=L[i].s;
function snow(t,n=60,op=.85){let s='';for(let k=0;k<n;k++){const sp=70+(k%5)*38,r=3+(k%4)*2;const y=((k*137+t*sp)%2000)-40,x=((k*211)%1160)-40+Math.sin(t*1.2+k)*26;s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#fff" opacity="${op*(0.45+(k%3)*0.25)}"/>`}return s}
const hat=(c=XR)=>`<path d="M-68,-38 Q-66,-132 18,-140 Q86,-142 108,-66 Q74,-98 52,-88 Q66,-62 66,-38Z" fill="${c}"/><path d="M18,-140 Q86,-142 108,-66 Q74,-98 52,-88 Q44,-118 18,-140Z" fill="#00000022"/><circle cx="108" cy="-56" r="19" fill="#fff"/><rect x="-78" y="-56" width="156" height="32" rx="16" fill="#fff"/>`;
const elfEars=`<path d="M-54,2 l-44,-20 q8,34 44,38Z" fill="#c99a74"/><path d="M54,2 l44,-20 q-8,34 -44,38Z" fill="#c99a74"/>`;
function lights(y,t,n=11,sag=60){let s=`<path d="M-20,${y} Q540,${y+sag*2} 1100,${y}" stroke="#0c3a2a" stroke-width="6" fill="none"/>`;const c=[XR,VOLT,'#3ec1ff',GOLD,'#4be08a'];for(let k=0;k<n;k++){const u=(k+0.5)/n,x=-20+1120*u,yy=y+sag*4*u*(1-u);const b=Math.sin(t*5+k*1.7)>-0.2;s+=`<circle cx="${x}" cy="${yy+20}" r="30" fill="${c[k%5]}" opacity="${b?0.22:0}"/><ellipse cx="${x}" cy="${yy+20}" rx="13" ry="18" fill="${c[k%5]}" opacity="${b?1:0.45}"/>`}return s}
function tree(x,y,sc,t,lit=1){let s=`<g transform="translate(${x},${y}) scale(${sc})">${rect(-22,-20,44,70,'#6b3a1c')}`;[[0,190,150],[110,160,140],[210,120,130]].forEach(([dy,w,h])=>{s+=`<polygon points="0,${-dy-h-20} ${w},${-dy} ${-w},${-dy}" fill="${XG}"/><polygon points="0,${-dy-h-20} ${w},${-dy} ${w*0.3},${-dy}" fill="#00000022"/>`});
 const P=[[-110,-30],[-40,-50],[50,-28],[120,-40],[-80,-140],[0,-150],[80,-135],[-40,-240],[40,-235]];const c=[XR,VOLT,'#3ec1ff',GOLD];P.forEach(([a,b],k)=>{const o=lit*(Math.sin(t*5+k*2)>-0.3?1:0.4);s+=`<circle cx="${a}" cy="${b}" r="26" fill="${c[k%4]}" opacity="${o*0.28}"/><circle cx="${a}" cy="${b}" r="12" fill="${lit>0.3?c[k%4]:'#1a5636'}"/>`});
 let st='';for(let k=0;k<10;k++){const r=k%2?18:44,a=-Math.PI/2+k*Math.PI/5;st+=`${f1(Math.cos(a)*r)},${f1(-375+Math.sin(a)*r)} `}
 return s+(lit>0.2?`<circle cy="-375" r="${80+Math.sin(t*4)*8}" fill="${GOLD}" opacity="${lit*0.22}"/>`:'')+`<polygon points="${st}" fill="${lit>0.3?GOLD:'#7d6a34'}"/></g>`}
function gift(x,y,w,h,c,rb,rot=0){return `<g transform="translate(${x},${y}) rotate(${rot})">${rect(-w/2,-h,w,h,c,8)}${rect(-w*0.09,-h,w*0.18,h,rb)}${rect(-w/2-6,-h,w+12,h*0.24,c,6,'stroke="#0002" stroke-width="4"')}${rect(-w*0.09,-h,w*0.18,h*0.24,rb)}<path d="M0,${-h} q-46,-52 -58,-14 q4,22 58,14 q46,-52 58,-14 q-4,22 -58,14" fill="${rb}"/></g>`}
// ---- santa / reindeer ----
function santa(x,y,sc,o={}){const {m=0,look=0,brow=0,eyes='open',aR=60,aL=20,tilt=0,ice=0}=o;const off=look*10;
 const arm=(a,xx,yy)=>`<g transform="translate(${xx},${yy}) rotate(${-a})">${rect(-28,-20,56,150,XR,28)}${rect(-32,104,64,26,'#fff',13)}<circle cy="146" r="30" fill="#17323c"/></g>`;
 const eye=k=>eyes==='happy'?`<path d="M${k-12},2 Q${k},-12 ${k+12},2" stroke="#1b1311" stroke-width="6" fill="none" stroke-linecap="round"/>`:eyes==='squint'?`<ellipse cx="${k}" cy="-2" rx="13" ry="5" fill="#fff"/><circle cx="${k+look*5}" cy="-2" r="5" fill="#1b1311"/>`:`<ellipse cx="${k}" cy="-2" rx="${eyes==='wide'?17:13}" ry="${eyes==='wide'?20:15}" fill="#fff"/><circle cx="${k+look*6}" cy="-1" r="6.5" fill="#1b1311"/>`;
 const ex=[-24+off,24+off];
 return `<g transform="translate(${x},${y}) scale(${sc})">${arm(aL,-92,-90)}<ellipse cy="0" rx="128" ry="142" fill="${XR}"/>${rect(-24,-136,48,270,'#fff',10)}${rect(-128,26,256,36,'#1b1311',6)}${rect(-32,18,64,52,GOLD,8)}${rect(-18,30,36,28,'#1b1311',4)}
 <g transform="translate(0,-196) rotate(${-tilt})"><circle r="66" fill="#e8b48f"/>${ex.map(eye).join('')}
 <line x1="${ex[0]-16}" y1="-32" x2="${ex[0]+14}" y2="${-32+brow*10}" stroke="#fff" stroke-width="11" stroke-linecap="round"/><line x1="${ex[1]+16}" y1="-32" x2="${ex[1]-14}" y2="${-32+brow*10}" stroke="#fff" stroke-width="11" stroke-linecap="round"/>
 <path d="M-70,0 Q-84,92 -40,120 Q0,156 40,120 Q84,92 70,0 Q50,26 24,20 Q0,8 -24,20 Q-50,26 -70,0Z" fill="#fff"/><ellipse cx="${off}" cy="${50}" rx="19" ry="${3+m*19}" fill="#5a1f1f"/><path d="M${off},24 q-34,-10 -54,20 q32,14 54,-8 q22,22 54,8 q-20,-30 -54,-20Z" fill="#eef3f6"/><circle cx="${off*1.4}" cy="16" r="14" fill="#e08a72"/>${ice>0?[-34,-12,12,34].map((k,i)=>`<polygon points="${k-9},108 ${k+9},108 ${k},${108+ice*(46+i%2*22)}" fill="#bfeaff"/>`).join(''):''}${hat()}</g>${arm(aR,92,-90)}</g>`}
function deerHead(x,y,sc,o={}){const {m=0,eyes='open',tilt=0,t=0}=o;const ant=f=>`<g transform="scale(${f},1)"><path d="M34,-96 Q70,-170 60,-230 M56,-160 Q100,-176 116,-222 M50,-130 Q92,-126 122,-148" stroke="#8a5a34" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M66,-70 q62,-30 84,8 q-40,34 -84,14Z" fill="#7a4a28"/></g>`;
 return `<g transform="translate(${x},${y}) scale(${sc}) rotate(${tilt})">${ant(1)}${ant(-1)}<ellipse cy="-30" rx="84" ry="92" fill="#8f5a33"/><ellipse cy="46" rx="70" ry="62" fill="#c08a5c"/>${[-34,34].map(k=>eyes==='flat'?`<ellipse cx="${k}" cy="-44" rx="19" ry="21" fill="#fff"/><circle cx="${k}" cy="-38" r="9" fill="#1b1311"/><path d="M${k-22},-66 h44 v22 h-44Z" fill="#7a4a28"/>`:`<ellipse cx="${k}" cy="-44" rx="19" ry="22" fill="#fff"/><circle cx="${k+3}" cy="-42" r="9" fill="#1b1311"/>`).join('')}<circle cy="18" r="40" fill="${XR}" opacity="${0.25+0.15*Math.sin(t*6)}"/><ellipse cy="18" rx="27" ry="22" fill="${XR}"/><ellipse cx="-8" cy="11" rx="7" ry="5" fill="#fff" opacity=".7"/><ellipse cy="${70+m*4}" rx="22" ry="${3+m*18}" fill="#3a1f1a"/></g>`}
function deerBody(x,y,sc,t,ph){const g=Math.sin(t*9+ph)*22;return `<g transform="translate(${x},${y}) scale(${sc})">${[-70,-40,40,70].map((k,i)=>`<g transform="translate(${k},30) rotate(${(i%2?g:-g)})">${rect(-10,0,20,100,'#6e4325',10)}</g>`).join('')}<ellipse rx="108" ry="58" fill="#8f5a33"/><path d="M-104,-22 q-30,-18 -34,8 q18,18 34,8Z" fill="#c08a5c"/><path d="M60,-20 L120,-110 L150,-80 L100,30Z" fill="#8f5a33"/>${rect(-14,-58,20,116,XR)}</g>`}
function nightSky(t,moon=1){let s=defsBase()+rect(0,0,W,H,'url(#night)');for(let k=0;k<44;k++)s+=`<circle cx="${(k*173)%1080}" cy="${(k*97)%1000+30}" r="${1+k%3}" fill="#fff" opacity="${0.25+0.4*Math.abs(Math.sin(t*2+k))}"/>`;if(moon)s+=`<circle cx="800" cy="360" r="190" fill="#fff6d0" opacity=".1"/><circle cx="800" cy="360" r="140" fill="#fff6d0"/><circle cx="760" cy="330" r="22" fill="#e9dcae"/><circle cx="840" cy="400" r="32" fill="#e9dcae"/>`;return s}
function roofs(t,sp=160,y=1380){let s='';for(let k=0;k<9;k++){const w=230,x=((k*250-t*sp)%2250+2250)%2250-300,h=150+(k*67)%150;s+=rect(x,y-h,w,h+600,'#0a2a36')+`<polygon points="${x-24},${y-h} ${x+w/2},${y-h-110} ${x+w+24},${y-h}" fill="${SNOW}"/><polygon points="${x},${y-h} ${x+w/2},${y-h-84} ${x+w},${y-h}" fill="#143d4b"/>`+rect(x+36,y-h+40,50,56,'url(#warm)',4)+rect(x+140,y-h+40,50,56,k%3?'url(#warm)':'#071820',4)}return s+rect(0,y+60,W,600,'#05161d')}
function sleigh(x,y,t,L,o={}){const b=Math.sin(t*3)*12;const sT=talk(L,'santa',t),eT=talk(L,'elf',t);
 return `<g transform="translate(${x},${y+b}) rotate(${Math.sin(t*2)*1.5})">
 <path d="M250,-30 Q420,-70 620,-50" stroke="#c98d3a" stroke-width="7" fill="none"/>
 <circle cx="-190" cy="-110" r="120" fill="#7a4a28"/><path d="M-250,-206 q60,-46 116,0" stroke="${GOLD}" stroke-width="12" fill="none"/>
 <clipPath id="ec"><rect x="-420" y="-700" width="840" height="740"/></clipPath><g clip-path="url(#ec)">${ada({x:-60,y:-10,s:0.86,hoodie:XG,pants:'#0c3a2a',skin:'#c99a74',hair:'#5b3a22',aA:o.elfPoint?95:35,aB:15,look:0.7,mouth:eT>0.45?'o':(o.elfMouth||'smile'),eyes:o.elfEyes||'open',brow:o.elfBrow||0,shadow:0,extra:elfEars+hat(XG)})}</g>
 ${santa(120,-100,0.92,{m:sT,look:o.look==null?0.4:o.look,aR:o.phone?98:50,aL:15,brow:o.brow||0,eyes:o.eyes||'open'})}
 ${o.phone?`<g transform="translate(258,-196) rotate(12)">${rect(-34,-60,68,122,'#0a0f12',12,'stroke="#31454f" stroke-width="4"')}${rect(-26,-50,52,100,'#8fe3ff',6)}</g><circle cx="244" cy="-142" r="26" fill="#17323c"/>`:''}
 <path d="M-310,-120 Q-260,-60 -230,-60 L210,-60 Q270,-60 300,-150 Q330,-20 240,80 L-220,80 Q-330,60 -310,-120Z" fill="${XR}"/><path d="M-310,-120 Q-260,-60 -230,-60 L210,-60 Q270,-60 300,-150" stroke="${GOLD}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M-290,140 H300 q60,0 60,-54" stroke="${GOLD}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M-150,80 V140 M150,80 V140" stroke="${GOLD}" stroke-width="12"/></g>`}
// ---- phone POV ----
function pov(t,inner,cold){let s=nightSky(t,0)+snow(t,40,.6);const j=Math.sin(t*2.4)*5;
 s+=`<g transform="translate(0,${j})">`+phoneAt('pv',inner,260,210,1,Math.sin(t*1.3)*1.2);
 s+=`<g fill="${XR}"><path d="M-40,1500 Q120,1160 250,900 q50,-50 70,10 q10,60 -40,150 L240,1500Z"/><path d="M1120,1500 Q960,1160 830,900 q-50,-50 -70,10 q-10,60 40,150 L840,1500Z"/></g><ellipse cx="286" cy="930" rx="46" ry="82" fill="#17323c" transform="rotate(14 286 930)"/><ellipse cx="794" cy="930" rx="46" ry="82" fill="#17323c" transform="rotate(-14 794 930)"/>`;
 if(cold>0)s+=`<path d="M262,226 Q300,${226-90*cold} 400,${226-60*cold} Q520,${226-140*cold} 640,${226-64*cold} Q770,${226-100*cold} 818,226 Q540,250 262,226Z" fill="${SNOW}"/>`+[300,380,470,600,700,770].map((k,i)=>`<polygon points="${k-13},232 ${k+13},232 ${k},${232+cold*(60+(i*37)%70)}" fill="#cfefff" opacity=".9"/>`).join('');
 return s+'</g>'+floor(1330,.85)}
function bubble(x,y,str,p,size=48,w){w=w||tw(str,size)*1.25+90;return `<g transform="translate(${x},${y}) scale(${p})">${rect(-w/2,-56,w,112,'#fff',56)}<polygon points="-50,50 0,50 -60,100" fill="#fff"/>${txt(0,16,str,size,INK,'InterK')}</g>`}
const K={};
const floor=(y=1340,o=.8)=>`<linearGradient id="flr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02141b" stop-opacity="0"/><stop offset=".22" stop-color="#02141b" stop-opacity="${o}"/><stop offset="1" stop-color="#02141b" stop-opacity="${o}"/></linearGradient>`+rect(0,y,W,H-y,'url(#flr)');
// ============ SKIT 1: Santa vs the slow website ============
K.fly=(t,D,L)=>{let s=nightSky(t)+roofs(t);const e=eo(seg(t,0,1.1));const x=lerp(-420,360,e);
 s+=`<g transform="translate(0,140) scale(.86)">`;s+=deerBody(x+610,900+Math.sin(t*3+1)*12,1,t,0)+deerHead(x+742,790+Math.sin(t*3+1)*12,0.62,{t,eyes:'open'});
 s+=sleigh(x,980,t,L,{phone:on(L,1,t),elfPoint:!on(L,1,t),eyes:t>L[1].s&&t<L[1].s+1?'happy':'open'})+'</g>';
 return s+snow(t)};
K.load=(t,D,L)=>{const p=0.03+0.05*seg(t,0,D);const c=eo(seg(t,L[1].s-0.4,L[1].e));let i=rect(0,0,512,1072,'#0a141a')+txt(256,150,'bellasbakery.com',34,PERI,'InterB');
 i+=`<g transform="translate(256,430) rotate(${t*150})"><circle r="104" fill="none" stroke="#1e3a47" stroke-width="22"/><path d="M0,-104 A104,104 0 0 1 104,0" fill="none" stroke="${XR}" stroke-width="22" stroke-linecap="round"/></g>`;
 i+=txt(256,730,Math.floor(p*100)+'%',150,FROST,'Anton')+txt(256,795,'Loading...',38,PERI,'InterB')+rect(66,840,380,22,'#1e3a47',11)+rect(66,840,380*p+14,22,XR,11);
 return pov(t,i,c)};
K.old=(t,D,L)=>{let i=rect(0,0,512,1072,'#c0c0c0')+rect(0,0,512,84,'#000080')+txt(20,56,"BELLA'S HOME PAGE",34,'#fff','InterK','start');
 i+=txt(256,170,'~ Merry Christmas ~',42,XR,'InterK')+`<g transform="translate(256,352) scale(${1+0.05*Math.sin(t*9)})">${txt(0,0,'2009',140,'#0a7a2a','Anton')}</g>`;
 i+=rect(36,390,440,74,'#ffee00')+[0,1,2,3,4,5].map(k=>`<polygon points="${36+k*78},464 ${62+k*78},390 ${96+k*78},390 ${70+k*78},464" fill="#000"/>`).join('')+rect(66,402,380,50,'#ffee00')+txt(256,438,'UNDER CONSTRUCTION',30,'#000','InterK');
 const a=on(L,1,t)?eb(seg(t,L[1].s,L[1].s+0.4)):0;
 i+=txt(256,560,'Visitors: 000012',30,'#006600','InterK')+txt(256,640,'Our address:',36,'#111','InterK')+rect(76,664,360,80,'#fff',0,'stroke="#777" stroke-width="4" stroke-dasharray="12 9"')+(a>0?`<g transform="translate(256,722) scale(${a})">${txt(0,0,'???',70,RED,'Anton')}</g>`:'');
 const pr=on(L,2,t);const T2=L[2]?L[2].s+0.9:99;const press=t>T2?1:0;
 i+=`<g transform="translate(256,880) scale(${1+0.05*Math.sin(t*8)*(pr?1:0)-0.08*bump(t,T2,0.3)})">${rect(-190,-56,380,112,press?XG:'#e8e8e8',0,'stroke="#fff" stroke-width="7"')}${txt(0,18,'♫ PLAY MUSIC ♫',38,press?'#fff':'#00e','InterK')}</g>`;
 let s=pov(t,i,0);if(press)for(let k=0;k<9;k++){const u=((t-T2)*0.7+k/9)%1;s+=txt(140+(k*113)%820+Math.sin(t*4+k)*40,1180-u*1000,k%2?'♪':'♫',90+(k%3)*30,[VOLT,XR,'#3ec1ff'][k%3],'InterK','middle',`opacity="${Math.sin(Math.PI*u)}"`)}
 return s};
K.deer=(t,D,L)=>{let s=nightSky(t)+roofs(t);const p=eb(seg(t,0,0.4));s+=`<g transform="translate(0,${(1-p)*500})"><path d="M280,1920 Q330,1130 540,1080 Q750,1130 800,1920 L280,1920Z" fill="#8f5a33"/>${rect(330,1160,420,56,XR,28)}<circle cx="540" cy="1230" r="38" fill="${GOLD}"/>${deerHead(540,860,2.1,{m:talk(L,'deer',t),eyes:'flat',t,tilt:Math.sin(t*2)*3})}</g>`;
 if(L[0]){const q=eb(seg(t,L[0].s+0.9,L[0].s+1.3));if(q>0)s+=`<g transform="translate(210,1080) scale(${q}) rotate(-7)">${rect(-150,-130,300,250,VOLT,30)}<path d="M0,-90 a52,52 0 0 1 52,52 q0,34 -52,92 q-52,-58 -52,-92 a52,52 0 0 1 52,-52Z" fill="${XR}"/><circle cy="-38" r="20" fill="#fff"/>${txt(0,98,'MAP',44,INK,'Anton')}</g>`;
 const r=eb(seg(t,L[0].s+2.0,L[0].s+2.4));if(r>0)s+=`<g transform="translate(850,1110) scale(${r}) rotate(6)">${rect(-190,-58,380,116,VOLT,58)}${txt(0,18,'Book now',52,INK,'InterK')}</g>`}
 return s+floor(1330,.82)+snow(t)};
K.shops=(t,D,L)=>{let s=nightSky(t,0);const g=y=>rect(0,y,W,900,'#e6f1f5');s+=g(1330);
 const shop=(x,w,lit,nm)=>rect(x,620,w,740,lit?'#17424f':'#0b1f27',12)+rect(x-14,590,w+28,46,SNOW,20)+rect(x,640,w,80,lit?XR:'#12303b')+[0,1,2,3,4].map(i=>rect(x+i*(w/5),640,w/10,80,lit?'#fff':'#0e2a35')).join('')+rect(x+34,790,w-210,360,lit?'url(#warm)':'#071820',12)+rect(x+w-150,850,120,510,lit?'#fff0c0':'#071820',10,lit?'':'stroke="#1d4b5d" stroke-width="4"');
 s+=shop(40,470,false)+shop(570,470,true);
 s+=`<g transform="translate(275,540)" opacity="${0.5+0.3*(Math.sin(t*15)>0.4)}">${rect(-200,-46,400,92,ABYSS,18,'stroke="#5a7482" stroke-width="5"')}${txt(0,22,"BELLA'S BAKERY",52,'#8aa0ad','Anton')}</g><g transform="translate(805,540)">${rect(-200,-46,400,92,ABYSS,18,`stroke="${VOLT}" stroke-width="6"`)}${txt(0,22,'NEXT DOOR',58,VOLT,'Anton')}</g>`;
 for(let k=0;k<6;k++){const c=[XR,VOLT,'#3ec1ff'][k%3];s+=`<circle cx="${600+k*82}" cy="${740+(k%2)*8}" r="13" fill="${c}" opacity="${Math.sin(t*6+k*2)>0?1:.5}"/>`}
 const sx=lerp(-500,1500,seg(t,0,3.0));
 s+=`<g transform="translate(${sx},250) scale(.5)">${deerBody(610,-60,1,t,0)}${deerHead(742,-170,0.62,{t})}${sleigh(0,0,t,[],{eyes:'happy'})}</g>`;
 const G=[[690,XR,VOLT,1.3,150,130],[860,XG,'#fff',1.55,130,120],[960,'#3ec1ff',XR,1.8,110,150],[770,VOLT,XR,2.05,120,100],[900,XR,'#fff',2.3,130,110]];
 G.forEach(([x,c,r,t0,w,h],k)=>{const u=seg(t,t0,t0+0.5);if(t<t0)return;const yy=lerp(320,k<3?1366:1366-125,u*u);s+=gift(x,yy,w,h,c,r,(1-u)*60)});
 const w1=eo(seg(t,1.7,2.3));const bt=talk(L,'bella',t);
 s+=ada({x:lerp(400,300,w1),y:1200,s:1.02,hoodie:'#f3f5f7',pants:'#7a3b52',skin:'#8a5a3a',aA:on(L,0,t)?150+Math.sin(t*16)*18:20,aB:on(L,0,t)?140-Math.sin(t*16)*18:10,look:0.9,eyes:'wide',mouth:bt>0.4?'scream':'o',brow:-1,lean:4,shadow:0,extra:`<path d="M-58,-46 q-26,-60 30,-66 q28,-34 60,0 q50,8 26,66Z" fill="#fff"/>`}).replace('<g transform="translate(',`<g opacity="${w1}" transform="translate(`);
 return s+snow(t)+floor(1370,.82)};
K.punch=(t,D,L)=>{const s0=L[0]?L[0].s:0,dl=(L[0]?L[0].e-L[0].s:2);const wd=[['EVEN','SANTA'],["WON'T",'WAIT'],['FOR A','SLOW SITE']];let i=0;const f=[0,0.36,0.62];f.forEach((x,k)=>{if(t>=s0+x*dl)i=k});const dt=t-(s0+f[i]*dl);
 let s=defsBase()+bgStripes();const two=wd[i];two.forEach((w,k)=>{const size=Math.min(290,100*930/tw(w,100)),p=eb(seg(dt,k*0.12,k*0.12+0.22)),hl=(i===2&&k===1)||(i===0&&k===1);const y=520+k*330;s+=`<g transform="translate(540,${y}) rotate(${k?3:-3}) scale(${1.3-0.3*p})" opacity="${clamp(p*2)}">${hl?rect(-tw(w,size)/2-30,-size*0.92,tw(w,size)+60,size*1.12,i===0?XR:VOLT,14):''}${txt(0,0,w,size,hl?(i===0?'#fff':INK):'#fff','Anton')}</g>`});
 s+=santa(540,1510+(1-eb(seg(t,0,.5)))*500,1.75,{m:0,brow:0.9,eyes:'squint',look:0,aL:-24,aR:24,tilt:Math.sin(t*3)*4});
 return s+snow(t,40)+brandBar()};
K.cta=(t,D,L)=>ctaScene(t,1)+snow(t,34,.6);
// ============ GREETING ============
const desk=(t,o)=>{const {sky=0,lit=0,open=1,eyes='open',mouth='smile',tilt=0,xh=0}=o;let s=defsBase()+rect(0,0,W,H,lit>0?`rgb(${Math.round(lerp(4,52,lit))},${Math.round(lerp(34,40,lit))},${Math.round(lerp(46,44,lit))})`:'#04222e');
 const c=(a,b)=>Math.round(lerp(a,b,sky));s+=rect(90,240,400,460,`rgb(${c(6,255)},${c(24,190)},${c(44,120)})`,18)+(sky<0.5?`<circle cx="380" cy="350" r="48" fill="#fff6d0"/>`:`<circle cx="290" cy="${lerp(760,470,eo(sky))}" r="84" fill="#fff2b0"/>`)+rect(90,240,400,460,'#0000',18,'stroke="#e8f0f4" stroke-width="16"')+rect(282,240,14,460,'#e8f0f4')+rect(90,462,400,14,'#e8f0f4');
 s+=tree(850,1090,1.45,t,lit);if(lit>0)s+=lights(120,t);
 s+=ada({x:470,y:1130,s:1.6,aA:open>0.5?48+Math.sin(t*22)*5:30,aB:open>0.5?44+Math.cos(t*20)*5:-6,eyes,mouth,tilt,look:0.1,shadow:0,extra:xh?hat():''});
 s+=rect(0,1130,W,800,'#5b3219')+rect(0,1130,W,26,'#7d4824');
 s+=`<g transform="translate(470,1132)">${rect(-190,-8,380,16,'#9fb2bc',8)}<g transform="scale(1,${Math.max(0.03,open)})">${rect(-170,-220,340,216,'#c9d6dd',16)}</g>${open>0.4?logo(0,-140,1.6):''}</g>`;
 s+=`<g transform="translate(790,1130)">${rect(-44,-84,88,84,VOLT,12)}<path d="M44,-66 q42,4 0,46" stroke="${VOLT}" stroke-width="12" fill="none"/>${[0,1].map(k=>`<path d="M${-14+k*28},-100 q-14,-22 0,-44 t0,-40" stroke="#fff" stroke-width="6" fill="none" opacity="${0.3+0.2*Math.sin(t*4+k)}"/>`).join('')}</g>`;return s};
K.hello=(t,D,L)=>desk(t,{mouth:'smile',eyes:t>D*0.55?'happy':'open'})+snow(t,0);
K.year=(t,D,L)=>{const a=L[1]?L[1].s:9,b=L[2]?L[2].s:9;const sky=t<a?0:1;let s=desk(t,{sky:t<a?0:eo(seg(t,a,a+0.6)),eyes:t<a?(Math.sin(t*2)>0.2?'closed':'squint'):(t<b?'wide':'happy'),mouth:t<a?'flat':(t<b?'o':'grin'),tilt:t<a?8*Math.sin(t*2):0});
 s+=`<g transform="translate(745,330)">${rect(-130,-60,260,120,ABYSS,24,`stroke="${VOLT}" stroke-width="5"`)}${txt(0,26,t<a?'11:58 PM':'5:30 AM',62,VOLT,'Anton')}</g>`;
 if(t>=b)[['Thank you!',760,520],['5 stars!',800,680],['See you again',730,840]].forEach(([w,x,y],k)=>{const p=eb(seg(t,b+0.2+k*0.35,b+0.55+k*0.35));if(p>0)s+=bubble(x,y,w,p,44)});return s};
K.close=(t,D,L)=>{const m=L[0].s+(L[0].e-L[0].s)*0.75;const o=1-eo(seg(t,m-0.25,m));const lit=eo(seg(t,m+0.05,m+0.35));return desk(t,{sky:0,open:o,lit,eyes:lit>0.3?'happy':'closed',mouth:lit>0.3?'grin':'smile',xh:lit>0.3})+(lit>0?snow(t,0):'')+(t>m&&t<m+0.2?rect(0,0,W,H,GOLD,0,'opacity=".25"'):'')};
K.feast=(t,D,L)=>{let s=defsBase()+rect(0,0,W,H,'#34282c')+rect(0,0,W,1100,'#4a2630');for(let k=0;k<9;k++)s+=rect(k*130,0,50,1100,'#ffffff','0','opacity=".025"');s+=tree(540,900,1.5,t,1)+lights(120,t);
 const lf=on(L,1,t)?Math.abs(Math.sin(t*11))*14:0;const pp=[[170,'#3ec1ff','#8a5a3a','#111',XR],[405,VOLT,'#b9825a','#1b1311',XG],[675,'#ff9f6b','#e0b08a','#7a4a28',XR],[910,'#b58cff','#6e4427','#0d0a08',XG]];
 pp.forEach(([x,h,sk,hr,ht],k)=>{s+=ada({x,y:1160-(k%2?lf:14-lf*0.8),s:1.28,f:k<2?1:-1,hoodie:h,skin:sk,hair:hr,aA:on(L,2,t)?165+Math.sin(t*10+k)*12:(on(L,1,t)?70:50+Math.sin(t*9+k)*30),aB:on(L,2,t)?160-Math.sin(t*10+k)*12:20,eyes:'happy',mouth:on(L,1,t)?'grin':(Math.sin(t*9+k)>0?'smile':'o'),tilt:Math.sin(t*5+k)*5,shadow:0,extra:hat(ht)})});
 s+=rect(0,1130,W,800,'#8c1f22')+rect(0,1130,W,34,'#fff')+[...Array(18)].map((_,k)=>`<circle cx="${k*64+20}" cy="1164" r="32" fill="#fff"/>`).join('');
 // food
 s+=`<g transform="translate(540,1128)"><ellipse rx="190" ry="26" fill="#dfe8ec"/><ellipse cy="-54" rx="130" ry="72" fill="#b9682c"/><ellipse cx="-40" cy="-84" rx="50" ry="20" fill="#e09a58" opacity=".7"/><ellipse cx="126" cy="-40" rx="52" ry="26" fill="#a85a24" transform="rotate(-24 126 -40)"/></g>`;
 s+=`<g transform="translate(200,1128)"><ellipse rx="120" ry="20" fill="#dfe8ec"/><path d="M-96,-6 Q0,-130 96,-6Z" fill="#e8622c"/>${[...Array(12)].map((_,k)=>`<circle cx="${-60+(k*37)%120}" cy="${-16-(k*23)%46}" r="6" fill="${k%3?'#ffb45c':'#4fae5a'}"/>`).join('')}</g>`;
 s+=`<g transform="translate(880,1128)"><ellipse rx="110" ry="18" fill="#dfe8ec"/>${rect(-76,-96,152,90,'#5b2c17',20)}<path d="M-80,-86 q0,-30 80,-30 q80,0 80,30 q-14,40 -34,8 q-20,34 -44,2 q-24,30 -44,-4 q-22,28 -38,-6Z" fill="#fff"/><circle cy="-124" r="14" fill="${XR}"/></g>`;
 return s};
function felix(x,y,w,k=1){const h=w*STK_R;return `<g transform="translate(${x},${y+(1-k)*700})"><image href="${STICKER}" x="${-w/2}" y="0" width="${w}" height="${h}"/><g transform="translate(${w*HATP[0]},${h*HATP[1]}) rotate(${HATP[3]}) scale(${w*HATP[2]/156})">${`<g transform="translate(0,40)">${hat()}</g>`}</g></g>`}
K.merry=(t,D,L)=>{let s=defsBase()+rect(0,0,W,H,'#0c3d2a')+`<radialGradient id="mg" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="#1f8a4c"/><stop offset="1" stop-color="#062418"/></radialGradient>`+rect(0,0,W,H,'url(#mg)');
 const p1=eb(seg(t,.1,.5)),p2=eb(seg(t,.4,.8));s+=lights(90,t);
 s+=`<g transform="translate(540,470) rotate(-4) scale(${p1})">${txt(0,0,'MERRY',300,'#fff','Anton')}</g><g transform="translate(540,740) rotate(-4) scale(${p2})">${rect(-480,-232,960,280,XR,24)}${txt(0,0,'CHRISTMAS',236,'#fff','Anton')}</g>`;
 s+=felix(540,900,640,eb(seg(t,.7,1.3)));
 s+=floor(1330,.82);
 return s+snow(t,70)};
K.gift=(t,D,L)=>{let s=defsBase()+bgSpot()+lights(70,t);const op=eb(seg(t,1.0,1.5));const c=eb(seg(t,L[1]?L[1].s:2,(L[1]?L[1].s:2)+0.4));
 s+=txt(540,330,'MY GIFT TO YOU',112,'#fff','Anton','middle',`opacity="${eo(seg(t,.1,.5))}"`);
 // site rises from box
 if(op>0){s+=`<circle cx="540" cy="840" r="${420*op}" fill="${VOLT}" opacity=".1"/>`;s+=`<clipPath id="bx"><rect x="0" y="0" width="1080" height="1130"/></clipPath><g clip-path="url(#bx)"><g transform="translate(${540-288*0.92},${lerp(1150,390,clamp(op,0,1.05))}) scale(.92)">${rect(-8,-8,592,900,'#0a0f12',30)}<clipPath id="ms"><rect width="576" height="884" rx="24"/></clipPath><g clip-path="url(#ms)"><g transform="scale(1.125)">${mockSite(t,eo(seg(t,2.4,D))*220)}</g></g></g></g>`}
 const sh=t<1?Math.sin(t*50)*6*seg(t,.4,1):0;
 s+=`<g transform="translate(${540+sh},0)">${rect(-300,1120,600,280,XR,16)}${rect(-46,1120,92,280,VOLT)}${rect(-330,1086,660,80,XR,14,'stroke="#0002" stroke-width="5"')}${rect(-46,1086,92,80,VOLT)}</g>`;
 if(op<=0.02)s+=`<path d="M540,1086 q-130,-140 -160,-40 q10,60 160,40 q130,-140 160,-40 q-10,60 -160,40" fill="${VOLT}"/>`;
 if(c>0)s+=`<g transform="translate(540,1000) rotate(-5) scale(${c*(1+0.03*Math.sin(t*7))})">${rect(-330,-120,660,226,VOLT,40,`stroke="${INK}" stroke-width="10"`)}${txt(0,-56,'COMMENT',44,INK,'InterK','middle','letter-spacing="8"')}${txt(0,82,'DEMO',136,INK,'Anton')}</g>`;
 return s+snow(t,34,.6)+brandBar()};
function R(t){let i=0;for(let k=0;k<SK.length;k++)if(t>=SK[k].t0)i=k;const sc=SK[i],u=t-sc.t0;let svg=K[sc.fn](u,sc.d,sc.lines);
 const fl=i>0&&u<0.13?0.5*(1-u/0.13):0;
 document.getElementById('stage').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${svg}${fl>0?`<rect width="${W}" height="${H}" fill="#fff" opacity="${fl}"/>`:''}</svg>`;
 const c=document.getElementById('cap');const l=sc.lines.find((l,k)=>u>=l.s-0.05&&u<(sc.lines[k+1]?sc.lines[k+1].s-0.05:sc.d)&&l.cap);
 if(l&&!sc.nocap){const k=eb((u-l.s+0.05)/0.22);const nm={santa:['SANTA',XR,'#fff'],elf:['ELF',XG,'#fff'],deer:['REINDEER','#8f5a33','#fff'],bella:['BELLA','#f3f5f7',INK]}[l.who];c.innerHTML=(nm?`<span style="display:inline-block;font-size:34px;letter-spacing:4px;background:${nm[1]};color:${nm[2]};padding:8px 26px;border-radius:30px;margin-bottom:16px;text-shadow:none">${nm[0]}</span><br>`:'')+l.cap;c.style.opacity=clamp((u-l.s+0.05)/0.08);c.style.transform=`scale(${0.85+0.15*k})`}else c.style.opacity=0}
