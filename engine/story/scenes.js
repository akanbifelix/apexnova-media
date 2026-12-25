// ===== story scenes (t = seconds into the story, 0..7) =====
const SC={};
const walk=(t,sp=14,amp=32)=>{const a=amp*Math.sin(t*sp);return {lA:a,lB:-a,aA:-a*0.7,aB:a*0.7,bob:Math.abs(Math.sin(t*sp))*-6}};
const groundShadow=(x,y,w)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="18" fill="#000" opacity=".35"/>`;
const person=(x,y,sc,col,t,ph)=>{const w=walk(t+ph,13,26);return ada({x,y:y+w.bob*sc,s:sc,f:-1,lA:w.lA,lB:w.lB,aA:w.aA,aB:w.aB,hoodie:col,pants:'#223',skin:ph>1?'#8a5a3a':'#c99a74',hair:'#111',shadow:0})};

// ---------- A: the PUSH door ----------
SC.push=(t)=>{
  let s=defsBase()+rect(0,0,W,H,'url(#night)');
  for(let r=0;r<16;r++)s+=`<line x1="0" y1="${120+r*80}" x2="${W}" y2="${120+r*80}" stroke="#0c3242" stroke-width="2" opacity=".6"/>`;
  s+=rect(0,1383,W,540,'#061b24')+rect(0,1383,W,10,'#0e3342');
  // door frame + interior
  const open=eo(seg(t,6.2,6.9));
  s+=rect(492,292,496,1100,'#0a2530',20,'stroke="#1d4b5d" stroke-width="6"');
  s+=rect(516,316,448,1067,'url(#warm)',6);
  // interior: shelves, lamps, people
  for(let k=0;k<3;k++)s+=rect(536,560+k*150,408,10,'#a9651f',3)+[0,1,2,3,4].map(j=>rect(552+j*78,520+k*150,46,40,j%2?'#c0392b':'#2b6c8f',6)).join('');
  s+=`<circle cx="740" cy="360" r="26" fill="#fff6d0"/><line x1="740" y1="316" x2="740" y2="336" stroke="#555" stroke-width="4"/>`;
  const laugh=seg(t,4.4,5.8)*(1-seg(t,5.9,6.2));
  const cust=(x,col,ph)=>`<g transform="translate(${x},${1060+Math.sin(t*20+ph)*5*laugh})"><circle cy="-30" r="42" fill="${col}"/><rect x="-52" y="12" width="104" height="330" rx="46" fill="${col}"/></g>`;
  s+=cust(690,'#5b2f12',0)+cust(850,'#43220d',2);
  if(laugh>0.02){[ [690,'HA HA',0],[850,'HA!',1.5] ].forEach(([x,w,ph])=>{const p=eb(seg(t,4.5+ph*0.3,4.9+ph*0.3));s+=`<g transform="translate(${x-30},${930}) scale(${p}) rotate(${Math.sin(t*18+ph)*4})"><rect x="-70" y="-34" width="160" height="62" rx="30" fill="#fff"/><polygon points="-20,24 0,24 -20,50" fill="#fff"/>${txt(10,10,w,34,INK,'InterK')}</g>`})}
  // glass panel (hinged on right)
  const k=1-0.8*open;
  s+=`<g transform="translate(964,0) scale(${k},1) translate(-964,0) translate(${Math.sin(t*95)*3*bump(t,1.3,0.25)+Math.sin(t*95)*3*bump(t,2.1,0.25)+Math.sin(t*95)*3*bump(t,2.9,0.25)},0)">${rect(516,316,448,1067,'#bfeaff',6,'opacity=".16"')}<polygon points="540,316 640,316 520,1383 516,1383 516,1383" fill="#fff" opacity=".07"/>${rect(516,316,448,1067,'#0000',6,'stroke="#b8e6f6" stroke-width="10" opacity=".55"')}${rect(548,780,18,280,'#e8f0f4',9)}</g>`;
  // PUSH sign
  const glow=seg(t,3.2,3.6)*(1-seg(t,5.4,5.9)); const pl=1+0.06*Math.sin(t*10)*glow;
  s+=`<g transform="translate(790,590) scale(${pl})">${glow>0?`<rect x="-150" y="-58" width="300" height="116" rx="22" fill="${VOLT}" opacity="${glow*0.35}" transform="scale(1.12)"/>`:''}${rect(-130,-44,260,88,VOLT,16)}${txt(-10,28,'PUSH',78,INK,'Anton')}<polygon points="88,-18 112,0 88,18" fill="${INK}"/></g>`;
  // Ada
  const x0=lerp(-170,246,eo(seg(t,0,0.95)));
  const w=t<0.95?walk(t,15,30):{lA:0,lB:0,aA:0,aB:0,bob:0};
  const hold=eo(seg(t,0.95,1.2))*(1-eo(seg(t,3.5,4.0)));
  const pul=bump(t,1.3,0.28)+bump(t,2.1,0.28)+bump(t,2.9,0.28);
  const cover=eo(seg(t,5.4,5.8))*(1-eo(seg(t,6.2,6.5)));
  const pushA=eo(seg(t,6.2,6.6));
  let aA=w.aA*(1-hold)+hold*82, aB=w.aB*(1-hold)+hold*72;
  aA=aA*(1-cover)+cover*168; aB=aB*(1-cover)+cover*160;
  aA=lerp(aA,96,pushA*(1-cover)); aB=lerp(aB,5,pushA*(1-cover));
  let eyes='open',mouth='smile',brow=0,look=1,eye=0.8,blush=0,sweat=0;
  if(t>=1.0&&t<3.5){mouth=pul>0.2?'o':'flat';brow=0.9;eyes=pul>0.2?'squint':'open';sweat=seg(t,2.4,3.0)}
  if(t>=3.5&&t<4.4){eyes='wide';mouth='o';brow=-1}
  if(t>=4.4){eyes='squint';mouth='worry';brow=-0.6;blush=seg(t,4.4,5.6);sweat=1}
  if(t>=5.4&&t<6.2){eyes='closed';mouth='flat'}
  if(t>=6.2){eyes='happy';mouth='grin';blush=0.4;sweat=0}
  s+=groundShadow(x0-pul*40+40,1390,150);
  s+=ada({x:x0-pul*40,y:1113+w.bob*1.5,s:1.5,lA:w.lA,lB:w.lB,aA,aB,lean:-pul*10,tilt:pul*-4+(t>4.4&&t<5.4?-6:0),eyes,mouth,brow,look,eye,blush,sweat,shadow:0});
  if(t>3.8&&t<4.6){const p=eb(seg(t,3.8,4.1));s+=`<g transform="translate(330,640) scale(${p})">${txt(0,0,'?',130,VOLT,'Anton')}</g>`}
  if(t>1.3){for(const a of [1.3,2.1,2.9]){const d=t-a;if(d>0&&d<0.35){s+=`<g stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="${1-d/0.35}"><path d="M590,820 q16,-20 0,-40"/><path d="M606,840 q22,-30 0,-60"/></g>`}}}
  s+=brandBar();
  return s;
};

// ---------- B: 1% battery ----------
SC.battery=(t)=>{
  let s=defsBase()+rect(0,0,W,H,'url(#night)');
  for(let k=0;k<9;k++){s+=`<circle cx="${(k*211)%1080}" cy="${(k*337)%700+120}" r="${40+(k%3)*30}" fill="#0e3a4c" opacity=".35"/>`}
  const pct=Math.max(1,Math.round(lerp(23,1,eo(seg(t,0.4,4.0)))));
  const dead=t>5.6;
  const shake=(pct<=5&&!dead)?Math.sin(t*60)*3:0;
  const col=pct>10?VOLT:RED;
  // Ada behind phone
  const sc=1.9,y0=1760;
  const cry=seg(t,5.6,6.2);
  let eyes='open',mouth='smile',brow=0,sw=0;
  if(t>1.2){mouth='worry';brow=-0.8;sw=0.6}
  if(t>3.0){eyes='wide';mouth='o';brow=-1;sw=1}
  if(t>4.3){mouth='scream'}
  if(dead){eyes='closed';mouth='scream';brow=-1;sw=1}
  s+=ada({x:540,y:y0,s:sc,f:1,aA:165,aB:165,tilt:Math.sin(t*(pct<=5?40:6))*(pct<=5?4:1.5)*(dead?0.3:1),eyes,mouth,brow,look:0,eye:0,sweat:sw,tear:cry,shadow:0,lean:0});
  // phone
  s+=`<g transform="translate(${shake},${dead?Math.sin(t*50)*2:0})">`;
  s+=rect(220,140,640,1040,'#000',80,'opacity=".4" transform="translate(10,16)"');
  s+=rect(220,140,640,1040,'#0a0f12',78,'stroke="#31454f" stroke-width="5"');
  s+=rect(246,166,588,988,dead?'#020405':'#07181f',58);
  if(!dead){
    s+=`<clipPath id="bs"><rect x="246" y="166" width="588" height="988" rx="58"/></clipPath><g clip-path="url(#bs)">`;
    s+=rect(246,166,588,988,'url(#gl1)','0','opacity=".5"');
    s+=txt(540,330,'Battery',44,PERI,'InterB');
    // battery icon
    s+=rect(340,400,360,190,'#0000',34,`stroke="${col}" stroke-width="12"`)+rect(706,462,28,66,col,10);
    s+=rect(356,416,Math.max(10,(328)*pct/100),158,col,20);
    s+=txt(540,830,pct+'%',230,col,'Anton');
    s+=txt(540,920,pct>10?'Charge soon':'Very low',40,pct>10?PERI:RED,'InterB');
    if(t>4.3){const p=eb(seg(t,4.3,4.6));s+=`<g transform="translate(540,1040) scale(${p})">${rect(-240,-60,480,120,RED,36)}${txt(0,-4,'Low battery',40,'#fff','InterK')}${txt(0,38,'1% remaining',32,'#ffd6d6','InterB')}</g>`}
    s+='</g>';
  } else {
    s+=`<g opacity="${eo(seg(t,5.6,5.9))}">${txt(540,670,'🔋',1,'#000')}${rect(430,610,220,110,'#0000',24,'stroke="#243a45" stroke-width="8"')}${txt(540,690,'0%',56,'#32505e','InterK')}</g>`;
  }
  s+=rect(420,176,240,22,'#0a0f12',11);
  s+='</g>';
  s+=`<defs><linearGradient id="fadeb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08303f" stop-opacity="0"/><stop offset="0.2" stop-color="#062a38" stop-opacity="1"/><stop offset="1" stop-color="#062a38" stop-opacity="1"/></linearGradient></defs>`+rect(0,1300,W,620,'url(#fadeb)');
  s+=brandBar();
  return s;
};

// ---------- C: dark street, bright shop ----------
SC.street=(t)=>{
  let s=defsBase()+rect(0,0,W,H,'url(#night)');
  for(let k=0;k<30;k++)s+=`<circle cx="${(k*173)%1080}" cy="${(k*97)%500+40}" r="${1+k%3}" fill="#fff" opacity="${0.25+0.3*Math.abs(Math.sin(t*2+k))}"/>`;
  // pavement
  s+=rect(0,1383,W,540,'#05161d')+rect(0,1383,W,12,'#12394a');
  // buildings
  const shop=(x,w,lit,name)=>{
    let g=rect(x,520,w,863,lit?'#17424f':'#0b1f27',14);
    g+=rect(x,520,w,90,lit?'#d4a01c':'#12303b',14)+[0,1,2,3,4,5].map(i=>rect(x+i*(w/6),520,(w/6)/2,90,lit?'#f0c43a':'#0e2a35')).join('');
    g+=rect(x+40,690,w-250,520,lit?'url(#warm)':'#071820',12);
    if(lit){for(let i=0;i<4;i++)g+=`<circle cx="${x+110+i*90}" cy="780" r="30" fill="#fff7d6" opacity=".85"/>`;}
    g+=rect(x+w-190,800,150,583,lit?'#fff0c0':'#071820',10,lit?'':'stroke="#12303b" stroke-width="4"');
    return g;
  };
  // lit cafe left, dark shop right
  s+=shop(30,500,true)+shop(560,490,false);
  s+=`<polygon points="260,1383 520,1383 400,1560 -60,1560" fill="#ffe3a0" opacity=".12"/>`;
  s+=`<g transform="translate(280,400)">${rect(-210,-52,420,104,'#001820',20,`stroke="${VOLT}" stroke-width="6"`)}${txt(0,26,'BRIGHT CAFE',66,VOLT,'Anton')}</g>`;
  const fl=0.28+0.25*(Math.sin(t*13)>0.6?1:0)+0.1*Math.sin(t*3);
  s+=`<g transform="translate(805,400)" opacity="${fl}">${rect(-210,-52,420,104,'#001820',20,'stroke="#5a7482" stroke-width="6"')}${txt(0,26,'YOUR BUSINESS',60,'#8aa0ad','Anton')}</g>`;
  // owner sad in dark window
  s+=`<clipPath id="win"><rect x="600" y="690" width="240" height="520" rx="12"/></clipPath><g clip-path="url(#win)">${ada({x:720,y:1130,s:1.0,f:1,aA:100+30*Math.sin(t*7),aB:0,hoodie:'#0e3a4c',pants:'#0a2530',skin:'#2a4a58',hair:'#04121a',mouth:'worry',brow:-1,eyes:'open',look:0,shadow:0,tilt:5})}</g>`;
  // queue / customers into cafe
  const cols=['#ff7a7a','#7ab8ff','#ffb27a'];
  for(let i=0;i<3;i++){const tt=t-0.2-i*1.1;if(tt<0)continue;const x=lerp(520,380,seg(tt,0,2.6));const y=1308;const vis=1-seg(tt,2.4,2.8);if(vis<=0.01)continue;s+=`<g opacity="${vis}">${person(x,y,0.62,cols[i],t,i)}</g>`}
  // Ada walking left
  let ax=1250,ph=0;
  const wk1=seg(t,0,2.4), pause=seg(t,2.4,3.6), wk2=seg(t,3.6,6.2);
  ax=lerp(1250,830,eo(wk1)); if(t>=2.4)ax=830; if(t>=3.6)ax=lerp(830,330,seg(t,3.6,6.0));
  const moving=(t<2.4&&wk1<1)||t>=3.6;
  const wl=moving?walk(t,13,26):{lA:0,lB:0,aA:0,aB:0,bob:0};
  const shrug=bump(t,2.7,0.6);
  const vis=1-seg(t,5.9,6.4);
  if(vis>0.02){
    const ey=t>=2.4&&t<3.6?'open':'open';
    s+=`<g opacity="${vis}">${ada({x:ax,y:1383-180*0.8+wl.bob*0.8,s:0.8,f:-1,lA:wl.lA,lB:wl.lB,aA:wl.aA+shrug*40,aB:wl.aB+shrug*40,look:t<3.6&&t>2.2?-0.3:0.6,mouth:t>=4.4?'worry':(t>=2.4&&t<3.6?'flat':'smile'),brow:t>=2.4&&t<3.6?-0.5:0,eyes:'open',eye:t<3.6&&t>2.2?-0.8:0.8,tilt:t>2.4&&t<3.6?-6:0})}</g>`;
  }
  if(t>2.5&&t<3.6){const p=eb(seg(t,2.5,2.8));s+=`<g transform="translate(${ax-20},${1383-180*0.8-420}) scale(${p})">${txt(0,0,'?',110,VOLT,'Anton')}</g>`}
  s+=brandBar();
  return s;
};

// ---------- D: 3am ----------
SC.night=(t)=>{
  let s=defsBase()+rect(0,0,W,H,'url(#night)');
  // window + moon
  s+=rect(700,140,300,380,'#04131b',20,'stroke="#1d4b5d" stroke-width="8"')+`<line x1="850" y1="140" x2="850" y2="520" stroke="#1d4b5d" stroke-width="6"/><line x1="700" y1="330" x2="1000" y2="330" stroke="#1d4b5d" stroke-width="6"/>`;
  s+=`<circle cx="920" cy="240" r="50" fill="#fff6d0"/><circle cx="905" cy="226" r="50" fill="#04131b"/>`;
  for(let k=0;k<6;k++)s+=`<circle cx="${720+k*45}" cy="${200+(k*53)%280}" r="3" fill="#fff" opacity=".7"/>`;
  // clock
  s+=`<circle cx="220" cy="260" r="110" fill="#0c2d3a" stroke="#31697f" stroke-width="8"/>`;
  for(let k=0;k<12;k++){const a=k*Math.PI/6;s+=`<line x1="${220+Math.sin(a)*92}" y1="${260-Math.cos(a)*92}" x2="${220+Math.sin(a)*104}" y2="${260-Math.cos(a)*104}" stroke="${FROST}" stroke-width="5"/>`}
  const mA=(t*2)*Math.PI/30;
  s+=`<line x1="220" y1="260" x2="220" y2="${260-76}" stroke="${FROST}" stroke-width="9" stroke-linecap="round" transform="rotate(${t*2} 220 260)"/><line x1="220" y1="260" x2="${220+Math.sin(Math.PI/2)*58}" y2="${260-Math.cos(Math.PI/2)*58}" stroke="${VOLT}" stroke-width="12" stroke-linecap="round"/>`;
  s+=txt(220,430,'3:00 AM',46,VOLT,'Anton');
  // pillow + Ada + blanket
  s+=`<ellipse cx="540" cy="720" rx="300" ry="150" fill="#cfe5ee"/>`;
  s+=ada({x:540,y:1040,s:1.5,f:1,eyes:'closed',mouth:t%2<1?'flat':'smile',tilt:8,look:0,shadow:0});
  s+=`<path d="M60,780 Q300,720 540,770 Q800,720 1020,780 L1020,990 L60,990Z" fill="#1f5f78"/><path d="M60,780 Q300,720 540,770 Q800,720 1020,780" stroke="#2c86a8" stroke-width="10" fill="none"/>`;
  [0,1,2].forEach(k=>{const tt=((t*0.5+k/3)%1);s+=txt(760+tt*80,640-tt*220,'Z',60+k*22,PERI,'InterK','middle',`opacity="${1-tt}"`)});
  s+=`<g transform="translate(70,520)">${rect(0,0,150,60,VOLT,30)}${txt(75,42,'YOU',34,INK)}</g>`;
  // bottom half
  s+=rect(0,980,W,940,'#031016')+rect(0,980,W,10,'#12394a');
  s+=`<g transform="translate(70,1010)">${rect(0,0,380,60,'#0000',30,`stroke="${VOLT}" stroke-width="4"`)}${txt(190,42,'THEIR WEBSITE',30,VOLT)}</g>`;
  const vib=(t>1.9?Math.sin(t*70)*2.5*(1-seg(t,5.6,6.0)):0);
  s+=`<g transform="translate(${760+vib},1030)">${rect(0,0,230,420,'#0a0f12',36,'stroke="#31454f" stroke-width="4"')}${rect(14,14,202,392,'#06222c',26)}${logo(115,120,0.9)}${txt(115,230,'Open 24/7',30,FROST,'InterK')}${txt(115,272,'Book online',24,PERI,'InterB')}${rect(40,310,150,50,VOLT,25)}${txt(115,344,'Book',26,INK)}</g>`;
  const chips=[['New enquiry',2.0],['Booking confirmed',3.2],['Call me back',4.4]];
  chips.forEach(([ttl,t0],i)=>{const p=eb(seg(t,t0,t0+0.35));if(p<=0)return;s+=`<g transform="translate(${70+i*0},${1100+i*110}) scale(${p})" style="transform-origin:left">${rect(0,0,620,92,VOLT,46)}<circle cx="50" cy="46" r="26" fill="${INK}"/>${txt(50,58,'✓',34,VOLT)}${txt(94,58,ttl,32,INK,'InterK','start')}</g>`});
  s+=brandBar();
  return s;
};

// ---------- E: shop that looks closed ----------
SC.shop=(t)=>{
  let s=defsBase()+rect(0,0,W,H,'url(#night)');
  for(let k=0;k<26;k++)s+=`<circle cx="${(k*191)%1080}" cy="${(k*89)%420+30}" r="${1+k%3}" fill="#fff" opacity=".4"/>`;
  s+=rect(0,1383,W,540,'#05161d')+rect(0,1383,W,12,'#12394a');
  // shop
  s+=rect(150,480,780,903,'#10303c',14)+rect(150,480,780,100,'#2a2a2a',14)+[0,1,2,3,4,5,6,7].map(i=>rect(150+i*97.5,480,48,100,'#3d3d3d')).join('');
  s+=rect(200,660,430,520,'#0a1a20',12)+rect(200,660,430,520,'#9fb7c0',12,'opacity=".13"');
  // cracks + dust streaks
  s+=`<path d="M300,660 L340,800 L310,880 L370,1000" stroke="#d6e6ec" stroke-width="3" fill="none" opacity=".5"/><path d="M520,700 L480,820 L540,900" stroke="#d6e6ec" stroke-width="3" fill="none" opacity=".4"/>`;
  s+=rect(690,760,190,623,'#0a1a20',10,'stroke="#1d4b5d" stroke-width="5"')+rect(700,770,170,603,'#9fb7c0',8,'opacity=".08"');
  s+=`<path d="M150,480 q120,30 140,200 q-80,-60 -140,-60Z" fill="#cfd8dc" opacity=".35"/><path d="M200,480 q60,60 70,140" stroke="#cfd8dc" stroke-width="2" fill="none" opacity=".5"/>`;
  s+=`<path d="M930,480 q-120,30 -140,200 q80,-60 140,-60Z" fill="#cfd8dc" opacity=".35"/>`;
  // crooked OPEN sign swinging
  const sw=Math.sin(t*3)*6+8;
  const flick=(Math.sin(t*17)>0.55?0.35:1);
  s+=`<g transform="translate(560,610) rotate(${sw} 0 -60)"><line x1="-90" y1="-60" x2="-60" y2="0" stroke="#777" stroke-width="5"/><line x1="90" y1="-60" x2="60" y2="0" stroke="#777" stroke-width="5"/>${rect(-150,0,300,110,'#1b1b1b',18,'stroke="#665" stroke-width="5"')}<g opacity="${flick}">${txt(-8,82,t>5.2?'OPE':'OPEN',86,'#ffb347','Anton')}</g></g>`;
  // fly
  s+=`<g transform="translate(${450+Math.sin(t*5)*70+Math.cos(t*9)*20},${760+Math.sin(t*7)*40})"><circle r="6" fill="#aaa"/><ellipse cx="-6" cy="-6" rx="9" ry="4" fill="#fff" opacity=".6"/></g>`;
  // tumbleweed
  const tw=((t-0.8)/5.5); if(tw>0&&tw<1.2){s+=`<g transform="translate(${1200-tw*1500},${1335}) rotate(${-tw*900})"><circle r="40" fill="none" stroke="#7a6a3a" stroke-width="5"/><path d="M-30,-10 L30,10 M-20,25 L20,-25 M0,-40 L0,40 M-40,0 L40,0" stroke="#7a6a3a" stroke-width="3"/></g>`}
  // Ada
  const arrive=eo(seg(t,0,1.4)), leave=seg(t,3.9,6.4);
  let x=lerp(-160,430,arrive); let f=1;
  if(t>=3.7){f=-1;x=lerp(430,-260,leave)}
  const moving=(t<1.4)||(t>=3.9);
  const wl=moving?walk(t,14,30):{lA:0,lB:0,aA:0,aB:0,bob:0};
  let eyes='open',mouth='smile',brow=0,look=0.8,eye=0,tilt=0,aA=wl.aA,aB=wl.aB,sweat=0;
  if(t>=1.5&&t<2.2){eyes='wide';mouth='o';brow=-0.5}
  if(t>=2.2&&t<3.7){eyes='squint';mouth='bleh';brow=0.6;aA=lerp(0,150,bump(t,2.4,1.1));tilt=-6}
  if(t>=3.7){eyes='squint';mouth='flat';brow=0.4}
  s+=groundShadow(x+30*f,1392,140);
  s+=ada({x,y:1149+wl.bob*1.3,s:1.3,f,lA:wl.lA,lB:wl.lB,aA,aB,eyes,mouth,brow,look,eye,tilt,sweat,shadow:0});
  if(t>=3.1&&t<4.6){const p=eb(seg(t,3.1,3.4));s+=`<g transform="translate(${x+120},${650}) scale(${p})"><ellipse cx="0" cy="0" rx="120" ry="64" fill="#fff"/><polygon points="-60,52 -30,52 -70,92" fill="#fff"/>${txt(0,14,'nope.',52,INK,'InterK')}</g>`}
  if(t>4.8){const g=eb(seg(t,4.8,5.4));s+=`<g transform="translate(420,${1000-Math.sin(t*2)*20}) scale(${g})" opacity=".92"><path d="M-50,60 L-50,-10 a50,60 0 0 1 100,0 L50,60 l-20,-16 l-15,16 l-15,-16 l-15,16 l-15,-16Z" fill="#fff"/><circle cx="-18" cy="-10" r="8" fill="#111"/><circle cx="18" cy="-10" r="8" fill="#111"/><ellipse cx="0" cy="18" rx="8" ry="10" fill="#111"/></g>`}
  s+=brandBar();
  return s;
};

// ---------- F: queue with no signs ----------
SC.queue=(t)=>{
  let s=defsBase()+rect(0,0,W,H,'url(#night)');
  for(let k=0;k<20;k++)s+=`<circle cx="${(k*173)%1080}" cy="${(k*97)%380+30}" r="${1+k%3}" fill="#fff" opacity=".35"/>`;
  s+=rect(0,1383,W,540,'#05161d')+rect(0,1383,W,12,'#12394a');
  // counter at the far right with a dark window
  s+=rect(760,760,300,623,'#0e2c38',14,'stroke="#1d4b5d" stroke-width="5"')+rect(790,800,240,170,'#0a1a20',10)+rect(760,1000,300,20,'#2a5a6d',6);
  s+=txt(910,920,'?',130,'#2a5a6d','Anton');
  // blank hanging signs (no words)
  const sway=(ph)=>Math.sin(t*2+ph)*3;
  [[190,0],[470,1.3],[750,2.4]].forEach(([x,ph])=>{
    s+=`<g transform="translate(${x},430) rotate(${sway(ph)} 0 -110)"><line x1="-60" y1="-110" x2="-40" y2="0" stroke="#777" stroke-width="4"/><line x1="60" y1="-110" x2="40" y2="0" stroke="#777" stroke-width="4"/>${rect(-100,0,200,100,'#1b2f38',14,'stroke="#3d6070" stroke-width="5" stroke-dasharray="14 10"')}${txt(0,66,'?',64,'#3d6070','Anton')}</g>`;
  });
  // queue people facing right
  const shuf=(ph)=>Math.sin(t*3+ph)*4;
  const qp=(x,col,ph)=>`<g transform="translate(${x},${1058+shuf(ph)})"><circle cy="-30" r="42" fill="${col}"/><rect x="-52" y="12" width="104" height="330" rx="46" fill="${col}"/></g>`;
  s+=qp(640,'#5b2f12',0)+qp(800,'#43220d',2)+qp(960,'#2e3d57',4);
  // question marks above queue
  const qm=seg(t,2.6,3.0)*(1-seg(t,6.2,6.6));
  if(qm>0)[[640,0],[800,0.4],[960,0.8]].forEach(([x,d])=>{const p=eb(seg(t,2.6+d*0.3,3.0+d*0.3));s+=`<g transform="translate(${x},${700-Math.sin(t*4+d)*8}) scale(${p})">${txt(0,0,'?',90,VOLT,'Anton')}</g>`});
  // Ada: arrives, looks around, shrugs, leaves
  const arrive=eo(seg(t,0,1.3)), leave=seg(t,5.0,6.8);
  let x=lerp(-160,330,arrive), f=1;
  if(t>=4.9){f=-1;x=lerp(330,-260,leave)}
  const moving=(t<1.3)||(t>=5.0);
  const wl=moving?walk(t,14,30):{lA:0,lB:0,aA:0,aB:0,bob:0};
  let eyes='open',mouth='smile',brow=0,look=0.8,eye=Math.sin(t*5)*0.8,tilt=0,aA=wl.aA,aB=wl.aB,sweat=0;
  if(t>=1.4&&t<4.9){eyes='wide';mouth='o';brow=-0.7;look=0.6+Math.sin(t*4)*0.6;tilt=Math.sin(t*4)*5}
  if(t>=2.4&&t<4.2){const sh=eo(seg(t,2.4,2.8));aA=lerp(0,70,sh);aB=lerp(0,70,sh)}
  if(t>=3.2&&t<4.9){eyes='squint';mouth='worry';brow=-0.8;sweat=seg(t,3.2,4.2)}
  if(t>=4.9){eyes='squint';mouth='flat';brow=0.5;look=0.4;eye=0;tilt=0}
  s+=groundShadow(x+30*f,1392,140);
  s+=ada({x,y:1149+wl.bob*1.3,s:1.3,f,lA:wl.lA,lB:wl.lB,aA,aB,eyes,mouth,brow,look,eye,tilt,sweat,shadow:0});
  if(t>=3.0&&t<4.8){const p=eb(seg(t,3.0,3.3));s+=`<g transform="translate(${x+150},${700}) scale(${p})"><ellipse cx="0" cy="0" rx="200" ry="72" fill="#fff"/><polygon points="-110,58 -70,58 -120,100" fill="#fff"/>${txt(0,16,'where do I go?',46,INK,'InterK')}</g>`}
  s+=brandBar();
  return s;
};

// ---------- G: lift button pressed again and again ----------
SC.button=(t)=>{
  let s=defsBase()+rect(0,0,W,H,'url(#night)');
  for(let r=0;r<16;r++)s+=`<line x1="0" y1="${120+r*80}" x2="${W}" y2="${120+r*80}" stroke="#0c3242" stroke-width="2" opacity=".6"/>`;
  s+=rect(0,1383,W,540,'#05161d')+rect(0,1383,W,10,'#0e3342');
  // lift frame, closed doors, dead indicator
  s+=rect(520,330,500,1053,'#0a2530',16,'stroke="#1d4b5d" stroke-width="6"');
  s+=rect(548,420,444,963,'#6b8794',6)+rect(548,420,222,963,'#7d98a5',6)+`<line x1="770" y1="420" x2="770" y2="1383" stroke="#2b4652" stroke-width="7"/>`;
  s+=`<polygon points="590,420 650,420 560,1383 548,1383 548,1383" fill="#fff" opacity=".08"/>`;
  const blink=Math.sin(t*5)>0?1:0.35;
  s+=rect(640,345,260,58,'#02080b',10)+txt(770,390,'– –',42,RED,'InterK','middle',`opacity="${blink}"`);
  // button panel
  const P=[1.2,1.65,2.05,2.4,2.7,2.98,3.25,3.5,3.75,4.0];
  const n=P.filter(p=>t>=p).length; let lit=0; P.forEach(p=>{if(t>=p&&t<p+0.18)lit=1});
  s+=rect(380,840,110,230,'#0f2a35',22,'stroke="#31697f" stroke-width="5"');
  s+=`<circle cx="435" cy="935" r="34" fill="${lit?VOLT:'#3a4f58'}"/>`+(lit?`<circle cx="435" cy="935" r="52" fill="${VOLT}" opacity=".25"/>`:'')+`<polygon points="435,990 458,1025 412,1025" fill="#5a7482"/>`;
  if(n>0&&t<5.2){s+=`<g transform="translate(435,790)">${txt(0,0,'×'+n,84,VOLT,'Anton')}</g>`}
  // Ada
  const arrive=eo(seg(t,0,1.0)), leave=seg(t,5.5,7.0);
  let x=lerp(-160,150,arrive), f=1; if(t>=5.4){f=-1;x=lerp(150,-260,leave)}
  const moving=t<1.0||t>=5.5; const wl=moving?walk(t,14,30):{lA:0,lB:0,aA:0,aB:0,bob:0};
  let aA=wl.aA,aB=wl.aB,eyes='open',mouth='smile',brow=0,sweat=0,look=0.8,tilt=0;
  if(t>=1.0&&t<5.4){let tap=0;P.forEach(p=>{tap=Math.max(tap,bump(t,p-0.1,0.22))});aA=74+tap*18;aB=0;
    eyes=t<2.6?'open':'squint';mouth=t<2.6?'flat':'bleh';brow=t<2.6?0.3:0.9;sweat=seg(t,2.4,3.6);tilt=t>3.5?-4:0}
  if(t>=4.4&&t<5.4){mouth='scream';brow=1}
  if(t>=5.4){eyes='squint';mouth='flat';brow=0.5}
  s+=groundShadow(x+30*f,1392,140);
  s+=ada({x,y:1149+wl.bob*1.3,s:1.3,f,lA:wl.lA,lB:wl.lB,aA,aB,eyes,mouth,brow,look,eye:0.6,tilt,sweat,shadow:0});
  if(t>=4.5&&t<5.5){const p=eb(seg(t,4.5,4.8));s+=`<g transform="translate(250,620) scale(${p})"><ellipse cx="0" cy="0" rx="160" ry="66" fill="#fff"/><polygon points="-60,56 -20,56 -80,100" fill="#fff"/>${txt(0,16,'come ON!',52,INK,'InterK')}</g>`}
  s+=brandBar();
  return s;
};

// ---------- H: website says open, door says closed ----------
SC.hours=(t)=>{
  let s=defsBase()+rect(0,0,W,H,'url(#night)');
  for(let k=0;k<24;k++)s+=`<circle cx="${(k*191)%1080}" cy="${(k*89)%360+30}" r="${1+k%3}" fill="#fff" opacity=".4"/>`;
  s+=rect(0,1383,W,540,'#05161d')+rect(0,1383,W,12,'#12394a');
  // shop front on the right
  s+=rect(450,500,570,883,'#10303c',14);
  s+=rect(450,500,570,92,'#d4a01c',14)+[0,1,2,3,4,5].map(i=>rect(450+i*95,500,47.5,92,'#f0c43a')).join('');
  s+=rect(490,660,250,520,'#0a1a20',12)+rect(490,660,250,520,'#9fb7c0',12,'opacity=".12"');
  s+=rect(780,700,200,683,'#0a1a20',10,'stroke="#1d4b5d" stroke-width="5"')+rect(792,712,176,659,'#9fb7c0',8,'opacity=".1"')+rect(800,1000,14,150,'#e8f0f4',7);
  // door rattle
  const rat=(bump(t,1.5,0.2)+bump(t,1.9,0.2))*Math.sin(t*90)*4;
  // clock board
  s+=`<g transform="translate(615,620)">${rect(-100,-34,200,68,'#02080b',12,'stroke="#31697f" stroke-width="3"')}${txt(0,14,'3:30 PM',40,VOLT,'Anton')}</g>`;
  // closed sign flips in
  const fl=eb(seg(t,2.4,2.85));
  if(t>=2.4)s+=`<g transform="translate(${880+rat},860) scale(1,${fl})">${rect(-80,-44,160,88,RED,14)}${txt(0,12,'CLOSED',36,'#fff','Anton')}</g>`;
  // website card (the old info)
  const c=eb(seg(t,0.3,0.7)); const old=seg(t,2.9,3.3);
  s+=`<g transform="translate(250,470) scale(${c}) rotate(${-4*old})">${rect(-210,-130,420,260,'#f3f5f7',26,'stroke="#d3dae0" stroke-width="4"')}${rect(-210,-130,420,56,'#e1e8ec',26)}<circle cx="-180" cy="-102" r="8" fill="#ff6b6b"/><circle cx="-156" cy="-102" r="8" fill="#ffbe3d"/><circle cx="-132" cy="-102" r="8" fill="#3ec96b"/>${txt(0,-24,'yourshop.com',30,'#5a6b75','InterB')}${txt(0,50,'Open till 8pm',50,'#1b2a30','InterK')}${txt(0,100,'Mon to Sat',28,'#5a6b75','InterB')}</g>`;
  if(old>0){const p=eb(seg(t,2.9,3.3));s+=`<g transform="translate(250,680) rotate(-8) scale(${p})"><line x1="-190" y1="-178" x2="${-190+380*p}" y2="-178" stroke="${RED}" stroke-width="9" stroke-linecap="round" transform="rotate(8 0 -178) translate(0,0)"/>${rect(-170,-46,340,92,'#0000',16,`stroke="${RED}" stroke-width="8"`)}${txt(0,22,'OUTDATED',66,RED,'Anton')}</g>`}
  // Ada
  const arrive=eo(seg(t,0,1.3)), leave=seg(t,4.7,6.6);
  let x=lerp(-160,640,arrive), f=1; if(t>=4.5){f=-1;x=lerp(640,-260,leave)}
  const moving=t<1.3||t>=4.7; const wl=moving?walk(t,14,30):{lA:0,lB:0,aA:0,aB:0,bob:0};
  let aA=wl.aA,aB=wl.aB,eyes='open',mouth='smile',brow=0,sweat=0,tilt=0;
  if(t>=1.4&&t<2.4){aA=lerp(0,98,eo(seg(t,1.4,1.55)))-bump(t,1.5,0.25)*14-bump(t,1.9,0.25)*14;tilt=-rat*0.5;eyes='open';mouth='flat'}
  if(t>=2.4&&t<4.5){eyes='wide';mouth='o';brow=-0.7;aA=lerp(98,10,eo(seg(t,2.4,2.9)))}
  if(t>=3.3&&t<4.5){eyes='squint';mouth='worry';brow=-0.8;sweat=seg(t,3.3,4.1)}
  if(t>=4.5){eyes='squint';mouth='flat';brow=0.5}
  s+=groundShadow(x+30*f,1392,140);
  s+=ada({x,y:1149+wl.bob*1.3,s:1.3,f,lA:wl.lA,lB:wl.lB,aA,aB,eyes,mouth,brow,look:0.8,eye:0.6,tilt,sweat,shadow:0});
  if(t>=3.6&&t<4.8){const p=eb(seg(t,3.6,3.9));s+=`<g transform="translate(${x-20},720) scale(${p})"><ellipse cx="0" cy="0" rx="150" ry="64" fill="#fff"/><polygon points="40,54 80,54 90,98" fill="#fff"/>${txt(0,16,'seriously?',48,INK,'InterK')}</g>`}
  s+=brandBar();
  return s;
};

// ---------- umbrella flips inside out ----------
SC.umbrella=(t)=>{
  let s=defsBase()+rect(0,0,W,H,'url(#night)');
  s+=rect(0,1383,W,540,'#05161d')+rect(0,1383,W,12,'#12394a');
  // rain
  for(let k=0;k<46;k++){const x=((k*97)%1200)-60+t*60, y=((k*181+t*900)%1500)-40;s+=`<line x1="${x}" y1="${y}" x2="${x-16}" y2="${y+46}" stroke="#8fd6ff" stroke-width="4" opacity=".45" stroke-linecap="round"/>`}
  // puddle
  s+=`<ellipse cx="760" cy="1405" rx="190" ry="22" fill="#12394a"/>`;
  const arrive=eo(seg(t,0,1.3)), leave=seg(t,4.8,6.7);
  let x=lerp(-160,500,arrive), f=1; if(t>=4.7){f=-1;x=lerp(500,-260,leave)}
  const moving=t<1.3||t>=4.8; const wl=moving?walk(t,14,30):{lA:0,lB:0,aA:0,aB:0,bob:0};
  const flip=eb(seg(t,1.6,2.0)), hold=t<4.7;
  let aA=wl.aA,aB=wl.aB,eyes='open',mouth='smile',brow=0,sweat=0,lean=0,tilt=0;
  if(hold)aA=172;
  if(t>=1.4&&t<4.7){lean=-10*bump(t,1.4,1.0)-3;eyes='wide';mouth='o';brow=-0.7}
  if(t>=3.2&&t<4.7){eyes='squint';mouth='worry';brow=-0.8;sweat=seg(t,3.2,4.1)}
  if(t>=4.7){eyes='squint';mouth='flat';brow=0.5}
  // gust lines
  if(t>=1.3&&t<2.6){const g=seg(t,1.3,2.6);for(let k=0;k<5;k++){const y=520+k*95,xx=1200-g*1500-k*70;s+=`<path d="M${xx},${y} q60,-24 120,0 t120,0" stroke="#fff" stroke-width="6" fill="none" opacity=".55" stroke-linecap="round"/>`}}
  s+=groundShadow(x+30*f,1392,140);
  s+=ada({x,y:1149+wl.bob*1.3,s:1.3,f,lA:wl.lA,lB:wl.lB,aA,aB,eyes,mouth,brow,look:0.8,eye:0.6,lean,tilt,sweat,shadow:0});
  if(hold){
    const ux=x+65*f, uy=746; const sc=lerp(1,-0.75,flip); const rot=Math.sin(t*30)*4*bump(t,1.5,0.7);
    s+=`<g transform="translate(${ux},${uy}) rotate(${rot})"><line x1="0" y1="0" x2="0" y2="-150" stroke="#cfd8dc" stroke-width="10" stroke-linecap="round"/><g transform="translate(0,-150) scale(1,${sc})"><path d="M-230,0 Q-210,-170 0,-170 Q210,-170 230,0 Q190,26 115,0 Q58,26 0,0 Q-58,26 -115,0 Q-190,26 -230,0Z" fill="${VOLT}"/>${[-120,-60,0,60,120].map(r=>`<line x1="0" y1="-170" x2="${r*1.7}" y2="-2" stroke="#b9cc19" stroke-width="4"/>`).join('')}</g></g>`;
  }else{
    s+=`<g transform="translate(560,1370) rotate(-12) scale(.5,.4)"><path d="M-230,0 Q-210,170 0,170 Q210,170 230,0 Q190,-26 115,0 Q58,-26 0,0 Q-58,-26 -115,0 Q-190,-26 -230,0Z" fill="${VOLT}"/><line x1="0" y1="-170" x2="0" y2="-330" stroke="#cfd8dc" stroke-width="16"/></g>`;
  }
  if(t>=3.4&&t<4.8){const p=eb(seg(t,3.4,3.7));s+=`<g transform="translate(${x+170},720) scale(${p})"><ellipse cx="0" cy="0" rx="150" ry="64" fill="#fff"/><polygon points="-60,54 -20,54 -90,100" fill="#fff"/>${txt(0,16,'again?!',52,INK,'InterK')}</g>`}
  s+=brandBar();
  return s;
};

// ---------- lost keys, locked out ----------
SC.keys=(t)=>{
  let s=defsBase()+rect(0,0,W,H,'url(#night)');
  for(let k=0;k<20;k++)s+=`<circle cx="${(k*173)%1080}" cy="${(k*97)%360+30}" r="${1+k%3}" fill="#fff" opacity=".35"/>`;
  s+=rect(0,1383,W,540,'#05161d')+rect(0,1383,W,12,'#12394a');
  // house door on the right
  s+=rect(620,420,420,963,'#10303c',16)+rect(680,520,300,863,'#6b3a1c',14)+rect(700,540,260,380,'#7d4824',10)+rect(700,950,260,400,'#7d4824',10);
  s+=`<circle cx="700" cy="1000" r="20" fill="#e7c44a"/><rect x="690" y="1030" width="20" height="50" rx="6" fill="#222"/>`;
  s+=rect(640,1383,380,14,'#3a4a52',4);
  // lock glow
  const gl=0.5+0.5*Math.sin(t*5); s+=`<circle cx="700" cy="1000" r="${34+gl*10}" fill="${RED}" opacity="${0.15+gl*0.15}"/>`;
  // Ada pats pockets
  const arrive=eo(seg(t,0,1.2)), leave=seg(t,5.0,6.8);
  let x=lerp(-160,330,arrive), f=1; if(t>=4.9){f=-1;x=lerp(330,-260,leave)}
  const moving=t<1.2||t>=5.0; const wl=moving?walk(t,14,30):{lA:0,lB:0,aA:0,aB:0,bob:0};
  let aA=wl.aA,aB=wl.aB,eyes='open',mouth='smile',brow=0,sweat=0,tilt=0,look=0.8,eye=0.5;
  if(t>=1.3&&t<4.9){const k=t*13;aA=28+Math.sin(k)*14;aB=28+Math.cos(k)*14;eyes='wide';mouth='o';brow=-0.7;tilt=Math.sin(t*4)*5}
  if(t>=3.2&&t<4.9){eyes='squint';mouth='worry';brow=-0.8;sweat=seg(t,3.2,4.1)}
  if(t>=4.9){eyes='squint';mouth='flat';brow=0.5;tilt=0}
  s+=groundShadow(x+30*f,1392,140);
  s+=ada({x,y:1149+wl.bob*1.3,s:1.3,f,lA:wl.lA,lB:wl.lB,aA,aB,eyes,mouth,brow,look,eye,tilt,sweat,shadow:0});
  // question marks
  if(t>=1.5&&t<4.9)for(let k=0;k<3;k++){const p=eb(seg(t,1.5+k*0.35,1.9+k*0.35));s+=`<g transform="translate(${x-120+k*120},${650-k*24-Math.sin(t*4+k)*8}) scale(${p})">${txt(0,0,'?',100,VOLT,'Anton')}</g>`}
  // distant keys glint on the ground far right bottom of view, unreachable
  s+=`<g transform="translate(560,1360)"><circle r="20" fill="none" stroke="#cfd8dc" stroke-width="7"/><rect x="18" y="-6" width="56" height="12" rx="4" fill="#cfd8dc"/><rect x="52" y="6" width="8" height="14" fill="#cfd8dc"/></g>`;
  if(t>=2.6&&t<4.9){const p=eb(seg(t,2.6,3.0));s+=`<g transform="translate(${x+130},520) scale(${p})"><ellipse cx="0" cy="0" rx="170" ry="64" fill="#fff"/><polygon points="-70,54 -30,54 -100,100" fill="#fff"/>${txt(0,16,'where are they?',42,INK,'InterK')}</g>`}
  s+=brandBar();
  return s;
};

// ---------- GPS recalculating ----------
SC.gps=(t)=>{
  let s=defsBase()+rect(0,0,W,H,'url(#night)');
  s+=rect(0,1383,W,540,'#05161d')+rect(0,1383,W,12,'#12394a');
  // big phone with map
  const ph=eb(seg(t,0.2,0.7));
  s+=`<g transform="translate(700,830) scale(${ph}) rotate(${Math.sin(t*2)*1.5})">${rect(-240,-400,480,800,'#0a1a20',46,'stroke="#31697f" stroke-width="8"')}${rect(-214,-370,428,740,'#0c2a36',30)}`;
  for(let k=-3;k<=3;k++)s+=`<line x1="${k*60}" y1="-360" x2="${k*60+40}" y2="360" stroke="#1d4b5d" stroke-width="14"/>`;
  for(let k=-3;k<=3;k++)s+=`<line x1="-205" y1="${k*95}" x2="205" y2="${k*95-30}" stroke="#1d4b5d" stroke-width="14"/>`;
  // route: loops around, recalculating
  const pts=[[-150,280],[-150,100],[0,60],[0,-100],[-120,-150],[-120,-250],[100,-250]];
  const drawn=Math.min(pts.length-1,Math.floor(seg(t,0.8,4.0)*(pts.length-1)));
  let d=`M${pts[0][0]},${pts[0][1]}`;for(let i=1;i<=drawn;i++)d+=` L${pts[i][0]},${pts[i][1]}`;
  s+=`<path d="${d}" stroke="${VOLT}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dp=pts[Math.min(drawn,pts.length-1)]; s+=`<circle cx="${dp[0]}" cy="${dp[1]}" r="${20+Math.sin(t*8)*4}" fill="#3aa0ff" stroke="#fff" stroke-width="6"/>`;
  const rc=(t>=2.0)?0.6+0.4*Math.sin(t*9):0;
  s+=rect(-190,-340,380,70,'#02080b',18,'opacity=".9"')+txt(0,-293,t>=2.0?'Recalculating...':'Route found',34,t>=2.0?RED:VOLT,'InterK');
  s+=`</g>`;
  if(rc>0)s+=`<circle cx="700" cy="560" r="${380+rc*40}" fill="none" stroke="${RED}" stroke-width="6" opacity="${rc*0.25}"/>`;
  // Ada
  const arrive=eo(seg(t,0,1.2)), leave=seg(t,5.0,6.8);
  let x=lerp(-160,270,arrive), f=1; if(t>=4.9){f=-1;x=lerp(270,-260,leave)}
  const moving=t<1.2||t>=5.0; const wl=moving?walk(t,14,30):{lA:0,lB:0,aA:0,aB:0,bob:0};
  let aA=wl.aA,aB=wl.aB,eyes='open',mouth='smile',brow=0,sweat=0,tilt=0;
  if(t>=1.3&&t<4.9){aA=lerp(0,95,eo(seg(t,1.3,1.6)));eyes='open';mouth='flat';tilt=Math.sin(t*3)*4}
  if(t>=2.4&&t<4.9){eyes='wide';mouth='o';brow=-0.7}
  if(t>=3.4&&t<4.9){eyes='squint';mouth='worry';brow=-0.8;sweat=seg(t,3.4,4.2)}
  if(t>=4.9){eyes='squint';mouth='flat';brow=0.5;tilt=0}
  s+=groundShadow(x+30*f,1392,140);
  s+=ada({x,y:1149+wl.bob*1.3,s:1.3,f,lA:wl.lA,lB:wl.lB,aA,aB,eyes,mouth,brow,look:0.9,eye:0.7,tilt,sweat,shadow:0});
  if(t>=3.6&&t<4.9){const p=eb(seg(t,3.6,3.9));s+=`<g transform="translate(${x-20},620) scale(${p})"><ellipse cx="0" cy="0" rx="160" ry="64" fill="#fff"/><polygon points="40,54 80,54 90,98" fill="#fff"/>${txt(0,16,'which way?!',46,INK,'InterK')}</g>`}
  s+=brandBar();
  return s;
};

// ---------- sticky note maze ----------
SC.sticky=(t)=>{
  let s=defsBase()+rect(0,0,W,H,'url(#night)');
  s+=rect(0,1383,W,540,'#05161d')+rect(0,1383,W,12,'#12394a');
  const cols=['#ffe45c','#ff8fb1','#7fe3ff','#9dff8a','#ffb35c'];
  const N=34;
  for(let k=0;k<N;k++){
    const d=0.2+k*0.12; if(t<d)continue;
    const p=eb(seg(t,d,d+0.3)); const cx=110+(k%6)*170+((k*37)%40)-20, cy=330+Math.floor(k/6)*170+((k*53)%30);
    const rot=((k*29)%24)-12+Math.sin(t*3+k)*1.2;
    s+=`<g transform="translate(${cx},${cy}) rotate(${rot}) scale(${p})">${rect(-70,-70,140,140,cols[k%5],6,'opacity=".95"')}${rect(-50,-34,100,8,'#0003',4)}${rect(-50,-12,70,8,'#0003',4)}${rect(-50,10,86,8,'#0003',4)}</g>`;
  }
  const arrive=eo(seg(t,0,1.2)), leave=seg(t,5.0,6.8);
  let x=lerp(-160,330,arrive), f=1; if(t>=4.9){f=-1;x=lerp(330,-260,leave)}
  const moving=t<1.2||t>=5.0; const wl=moving?walk(t,14,30):{lA:0,lB:0,aA:0,aB:0,bob:0};
  let aA=wl.aA,aB=wl.aB,eyes='open',mouth='smile',brow=0,sweat=0,tilt=0,look=0.8,eye=0.5;
  if(t>=1.3&&t<4.9){aA=lerp(0,110,eo(seg(t,1.3,1.7)));aB=lerp(0,70,eo(seg(t,1.5,1.9)));eyes='wide';mouth='o';brow=-0.7;tilt=Math.sin(t*4)*5;eye=Math.sin(t*5)*0.8}
  if(t>=3.2&&t<4.9){eyes='squint';mouth='worry';brow=-0.8;sweat=seg(t,3.2,4.1)}
  if(t>=4.9){eyes='squint';mouth='flat';brow=0.5;tilt=0}
  s+=groundShadow(x+30*f,1392,140);
  s+=ada({x,y:1149+wl.bob*1.3,s:1.3,f,lA:wl.lA,lB:wl.lB,aA,aB,eyes,mouth,brow,look,eye,tilt,sweat,shadow:0});
  if(t>=2.8&&t<4.9){const p=eb(seg(t,2.8,3.1));s+=`<g transform="translate(${x+170},1010) scale(${p})"><ellipse cx="0" cy="0" rx="190" ry="64" fill="#fff"/><polygon points="-90,54 -50,54 -110,100" fill="#fff"/>${txt(0,16,'which one?!',46,INK,'InterK')}</g>`}
  s+=brandBar();
  return s;
};

// ---------- wrong order at the restaurant ----------
SC.order=(t)=>{
  let s=defsBase()+rect(0,0,W,H,'url(#night)');
  s+=rect(0,1383,W,540,'#05161d')+rect(0,1383,W,12,'#12394a');
  for(let k=0;k<3;k++)s+=`<line x1="${200+k*320}" y1="250" x2="${200+k*320}" y2="380" stroke="#777" stroke-width="4"/><path d="M${140+k*320},380 h120 a60,60 0 0 1 -120,0z" fill="#e7c44a" opacity=".85"/><circle cx="${200+k*320}" cy="430" r="150" fill="#e7c44a" opacity=".07"/>`;
  // table on the right
  s+=rect(560,1070,470,26,'#8a5a3a',8)+rect(620,1096,26,287,'#6b3a1c',4)+rect(940,1096,26,287,'#6b3a1c',4);
  // menu board
  s+=rect(70,520,340,230,'#10303c',16,'stroke="#31697f" stroke-width="6"')+txt(240,610,'MENU',52,VOLT,'Anton')+rect(110,640,260,10,'#2a5a6d',4)+rect(110,676,200,10,'#2a5a6d',4);
  // plate slides in
  const slide=eo(seg(t,2.9,3.6)); const px=lerp(1200,790,slide);
  s+=`<g transform="translate(${px},1050)"><ellipse cx="0" cy="8" rx="150" ry="26" fill="#eef3f6"/><ellipse cx="0" cy="0" rx="120" ry="20" fill="#dfe8ec"/>`;
  [[-60,-20],[-20,-34],[30,-26],[70,-14],[0,-8],[-40,-6]].forEach(([a,b],i)=>{s+=`<ellipse cx="${a}" cy="${b}" rx="38" ry="22" fill="${i%2?'#4cd05a':'#2fae43'}" transform="rotate(${i*25} ${a} ${b})"/>`});
  s+=`</g>`;
  // Ada
  const arrive=eo(seg(t,0,1.2)), leave=seg(t,5.0,6.8);
  let x=lerp(-160,330,arrive), f=1; if(t>=4.9){f=-1;x=lerp(330,-260,leave)}
  const moving=t<1.2||t>=5.0; const wl=moving?walk(t,14,30):{lA:0,lB:0,aA:0,aB:0,bob:0};
  let aA=wl.aA,aB=wl.aB,eyes='open',mouth='smile',brow=0,sweat=0,tilt=0,look=0.8,eye=0.5;
  if(t>=1.3&&t<2.9){aA=lerp(0,70,eo(seg(t,1.3,1.6)));mouth='grin'}
  if(t>=3.4&&t<4.9){eyes='wide';mouth='o';brow=-0.7;aA=lerp(70,20,eo(seg(t,3.4,3.8)));tilt=Math.sin(t*4)*4}
  if(t>=3.9&&t<4.9){eyes='squint';mouth='worry';brow=-0.8;sweat=seg(t,3.9,4.5)}
  if(t>=4.9){eyes='squint';mouth='flat';brow=0.5;tilt=0}
  s+=groundShadow(x+30*f,1392,140);
  s+=ada({x,y:1149+wl.bob*1.3,s:1.3,f,lA:wl.lA,lB:wl.lB,aA,aB,eyes,mouth,brow,look,eye,tilt,sweat,shadow:0});
  if(t>=1.4&&t<2.9){const p=eb(seg(t,1.4,1.7));s+=`<g transform="translate(${x+160},760) scale(${p})"><ellipse cx="0" cy="0" rx="230" ry="68" fill="#fff"/><polygon points="-110,58 -70,58 -120,100" fill="#fff"/>${txt(0,16,'one burger please!',44,INK,'InterK')}</g>`}
  if(t>=3.7&&t<4.9){const p=eb(seg(t,3.7,4.0));s+=`<g transform="translate(${x+150},760) scale(${p})"><ellipse cx="0" cy="0" rx="190" ry="64" fill="#fff"/><polygon points="-90,54 -50,54 -110,100" fill="#fff"/>${txt(0,16,'that is a salad',44,INK,'InterK')}</g>`}
  s+=brandBar();
  return s;
};
