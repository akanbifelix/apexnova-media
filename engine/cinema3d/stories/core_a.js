import * as THREE from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {TTFLoader} from 'three/examples/jsm/loaders/TTFLoader.js';
import {Font} from 'three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import anton from './anton.ttf';
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646},rr=(a,b)=>a+(b-a)*rnd();
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const P=new Uint8Array(512);{const p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(rnd()*(i+1));[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)P[i]=p[i&255]}
const GX=[],GY=[];for(let i=0;i<256;i++){const a=i/256*Math.PI*2;GX.push(Math.cos(a));GY.push(Math.sin(a))}
function n2(x,y,per=256){let X=Math.floor(x),Y=Math.floor(y);const fx=x-X,fy=y-Y,m=v=>((v%per)+per)%per&255;const x0=m(X),x1=m(X+1),y0=m(Y),y1=m(Y+1);const u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);const g=(a,b,dx,dy)=>{const h=P[P[a]+b];return GX[h]*dx+GY[h]*dy};return 1.45*mix(mix(g(x0,y0,fx,fy),g(x1,y0,fx-1,fy),u),mix(g(x0,y1,fx,fy-1),g(x1,y1,fx-1,fy-1),u),v)}
function dt(d,S,srgb){const t=new THREE.DataTexture(d,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
function noiseTex(){const S=512,d=new Uint8Array(S*S*4);const f=(x,y,p,o)=>{let s=0,a=.55;for(let i=0;i<o;i++){s+=a*n2(x*p,y*p,p);p*=2;a*=.52}return s};for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=i/S,y=j/S,k=(j*S+i)*4;d[k]=255*cl(.5+f(x,y,4,6)*.62);d[k+1]=255*cl(.5+f(x+.37,y+.11,8,5)*.62);d[k+2]=255*cl(.5+f(x+.7,y+.3,32,3)*.7);d[k+3]=255*P[(P[(i>>1)&255]+(j>>1))&255]/255}return dt(d,S)}
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});document.getElementById('v').appendChild(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(58,9/16,.08,400);
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const LA=V3(-3.3,2.0,-.4),LB=V3(3.3,2.0,-.4),L1=V3(-5.35,4.25,7.6),L2=V3(5.35,4.25,13.5);
const U={uN:{value:noiseTex()},uT:{value:0},gA:{value:1},gB:{value:0},gL:{value:1},LA:{value:LA},LB:{value:LB},L1:{value:L1},L2:{value:L2},fogC:{value:V3(.030,.052,.088)},fogD:{value:.017},rimC:{value:V3(.30,.42,.7)}};
const COMMON=`uniform sampler2D uN;uniform float uT,gA,gB,gL,fogD;uniform vec3 LA,LB,L1,L2,fogC,rimC;
float sct(vec3 ro,vec3 rd,float t,vec3 l){vec3 q=ro-l;float b=dot(rd,q),c=dot(q,q);float s=1./sqrt(max(c-b*b,.012));return s*(atan((t+b)*s)-atan(b*s));}
vec3 air(vec3 c,vec3 wp){vec3 rd=wp-cameraPosition;float d=length(rd);rd/=d;float t=min(d,60.);float n=.55+.9*texture2D(uN,wp.xy*.035+vec2(uT*.012,wp.z*.05)).r;
 float f=1.-exp(-d*fogD*exp(-max(wp.y-1.,0.)*.03));c=mix(c,fogC*(.8+.5*n),f);
 vec3 W=vec3(1.,.56,.24);c+=n*(gL*W*.0125*sct(cameraPosition,rd,t,L1)+gL*W*.0125*sct(cameraPosition,rd,t,L2)+vec3(1.,.60,.28)*(gA*.016*sct(cameraPosition,rd,t,LA)+gB*.016*sct(cameraPosition,rd,t,LB)));return c;}
`;
const BUMP=`vec3 bmp(vec3 p,vec3 N,float h){vec3 a=dFdx(p),b=dFdy(p);vec3 r1=cross(b,N),r2=cross(N,a);float det=dot(a,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*N-g);}
float gH=0.;
vec4 brick(vec2 p,vec2 s,float m){float r=floor(p.y/s.y);p.x+=mod(r,2.)*s.x*.5;vec2 id=vec2(floor(p.x/s.x),r),f=fract(p/s);vec2 e=min(f,1.-f)*s;float w=fwidth(p.x)+fwidth(p.y);float k=smoothstep(m-w*.5,m+w*.5+.006,min(e.x,e.y));vec4 h=texture2D(uN,(id+.5)*vec2(.0371,.0713));return vec4(k,h.a,h.r,min(e.x,e.y));}
`;
const FOL=THREE.ShaderChunk.lights_lambert_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',`reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );float bk=saturate(-dot(geometryNormal,directLight.direction));reflectedLight.directDiffuse += directLight.color*BRDF_Lambert(material.diffuseColor)*vec3(1.25,1.12,.4)*(bk*.9+.08);`);
let mid=0;
function mat(o,{color='',normal='',emis='',rough='',leaf=false,vert='',lam=false,rest=''}={}){const m=new (leaf||lam?THREE.MeshLambertMaterial:THREE.MeshStandardMaterial)(o),key='s'+mid++;m.customProgramCacheKey=()=>key;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vWP;varying vec3 vWN;varying vec3 vRP;uniform float uT;\n'+(rest=='rp'?'attribute vec3 rp;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(rest?'vRP='+rest+';':'vRP=vec3(0.);')+vert).replace('#include <project_vertex>',`vec4 wq=vec4(transformed,1.);vec3 wn=objectNormal;
#ifdef USE_INSTANCING
 wq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;
#endif
 vWP=(modelMatrix*wq).xyz;vWN=mat3(modelMatrix)*wn;
#include <project_vertex>`);
 s.fragmentShader='varying vec3 vWP;varying vec3 vWN;varying vec3 vRP;\n'+COMMON+BUMP+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+color).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+rough).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normal).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+emis).replace('#include <opaque_fragment>','outgoingLight=air(outgoingLight,vWP);\n#include <opaque_fragment>');
 if(leaf)s.fragmentShader=s.fragmentShader.replace('#include <lights_lambert_pars_fragment>',FOL)};return m}
// ---------- materials ----------
const brickM=(a,b,mo)=>mat({roughness:.92},{color:`{float ax=step(.5,abs(vWN.x));vec2 p=vec2(mix(vWP.x,vWP.z,ax),vWP.y);vec4 k=brick(p,vec2(.235,.078),.006);vec4 n=texture2D(uN,p*.11),g=texture2D(uN,p*1.7);vec3 c=mix(vec3(${a}),vec3(${b}),k.y)*(.62+.55*g.b)*(.72+.6*n.r);c=mix(vec3(${mo})*(.6+.6*g.g),c,k.x);c*=mix(.5,1.,smoothstep(0.,1.1,vWP.y+n.g*.8-.3));c*=.72+.5*smoothstep(.35,.62,texture2D(uN,vec2(p.x*.33,p.y*.035)).r);diffuseColor.rgb=c;gH=k.x*.010+g.b*.004*k.x;gH*=smoothstep(22.,6.,length(vWP-cameraPosition));}`,normal:'normal=bmp(-vViewPosition,normal,gH);'});
const bA=brickM('.23,.085,.055','.36,.17,.11','.20,.18,.16'),bB=brickM('.15,.10,.085','.27,.20,.16','.15,.14,.13'),bC=brickM('.10,.085,.085','.22,.17,.15','.12,.12,.12');
const paint=(c,r=.42)=>mat({color:c,roughness:r,metalness:0},{color:`{vec4 n=texture2D(uN,(vWP.xy+vWP.zz)*vec2(.5,.09)*2.),g=texture2D(uN,(vWP.xy+vWP.zy)*1.1);diffuseColor.rgb*=.72+.35*n.b+.2*(g.r-.5);}`});
const stone=mat({color:0x8d8a84,roughness:.85},{color:`{vec4 n=texture2D(uN,(vWP.xy+vWP.zz)*.7),g=texture2D(uN,(vWP.xy+vWP.zy)*3.);diffuseColor.rgb*=.45+.5*n.r+.25*g.b;gH=g.b*.006;}`,normal:'normal=bmp(-vViewPosition,normal,gH);'});
const iron=mat({color:0x15191c,roughness:.38,metalness:.6}),woodI=mat({color:0x8a5a30,roughness:.6},{color:'{vec4 n=texture2D(uN,vWP.xy*vec2(.35,2.4)+vWP.z);diffuseColor.rgb*=.55+.8*n.g;}'});
const glow=(c,k,u)=>mat({color:0x000000,emissive:c,roughness:1},{emis:`totalEmissiveRadiance*=${k.toFixed(2)}*${u};`});
const W0=new THREE.Color(1,.55,.20);
const add=(g,m,x,y,z,o={})=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);if(o.r)q.rotation.set(...o.r);q.castShadow=o.c!==false;q.receiveShadow=true;(o.p||scene).add(q);return q};
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const glassM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:'varying vec3 w;varying vec3 n;void main(){w=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`varying vec3 w;varying vec3 n;${COMMON}void main(){vec3 v=normalize(cameraPosition-w);float f=pow(1.-abs(dot(v,normalize(n))),4.);vec3 r=reflect(-v,normalize(n));vec4 q=texture2D(uN,w.xy*vec2(.8,.32));float dr=smoothstep(.60,.72,texture2D(uN,w.xy*vec2(1.9,1.4)).b);float st=smoothstep(.45,.75,q.r)*smoothstep(2.0,.7,w.y);vec3 c=mix(vec3(.045,.075,.12),vec3(.10,.14,.20),smoothstep(0.,.6,r.y+q.g*.2))+dr*.05;gl_FragColor=vec4(c,.13+f*.6+st*.10+dr*.12);}`});
const sign=(t,bg,fg)=>cv(1536,240,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let s=170;g.font=s+'px Anton';while(g.measureText(t).width>w*.86){s-=4;g.font=s+'px Anton'}if('letterSpacing' in g)g.letterSpacing='10px';g.fillText(t,w/2,h/2+8)});
const leafT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');for(let i=0;i<34;i++){const a=rr(0,6.28),r=rr(4,92),x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,v=rr(.55,1.15);g.save();g.translate(x,y);g.rotate(a+rr(-.7,.7));g.fillStyle=`rgb(${62*v|0},${104*v|0},${44*v|0})`;g.beginPath();g.moveTo(-26,0);g.quadraticCurveTo(0,-15,28,0);g.quadraticCurveTo(0,15,-26,0);g.fill();g.strokeStyle='rgba(170,200,120,.5)';g.lineWidth=1.4;g.beginPath();g.moveTo(-24,0);g.lineTo(26,0);g.stroke();g.restore()}const im=g.getImageData(0,0,256,256),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=50;d[i+1]=84;d[i+2]=36}const t=dt(new Uint8Array(d.buffer),256);t.colorSpace=THREE.SRGBColorSpace;return t})();
const leafM=mat({map:leafT,alphaTest:.45,side:THREE.DoubleSide},{leaf:true,vert:'transformed.x+=sin(uT*1.3+instanceMatrix[3].y*5.+instanceMatrix[3].x*3.)*.03*position.y;'});const leafD=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leafT,alphaTest:.4,side:THREE.DoubleSide});
const M=new THREE.Matrix4(),QT=new THREE.Quaternion(),E3=new THREE.Euler(),SC=new THREE.Vector3();
function leaves(list,s0){const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),leafM,list.length);list.forEach(([x,y,z],i)=>{E3.set(rr(-1.2,1.2),rr(0,6.28),rr(-1,1));const s=s0*rr(.7,1.3);M.compose(V3(x,y,z),QT.setFromEuler(E3),SC.set(s,s,s));im.setMatrixAt(i,M);im.setColorAt(i,new THREE.Color().setScalar(rr(.6,1.2)))});im.customDepthMaterial=leafD;im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im)}
function bay(x,z){add(new THREE.CylinderGeometry(.24,.18,.44,20),mat({color:0x2b2f33,roughness:.5}),x,.30,z);add(new THREE.CylinderGeometry(.022,.03,.9,8),woodI,x,.9,z);const l=[];for(let i=0;i<300;i++){const a=rr(0,6.28),b=Math.acos(rr(-1,1)),r=.42*Math.pow(rnd(),.28);l.push([x+Math.sin(b)*Math.cos(a)*r,1.62+Math.cos(b)*r,z+Math.sin(b)*Math.sin(a)*r])}leaves(l,.21)}
function boxPlant(x,y,z,w){add(box(w,.2,.24),paint(0x20282b),x,y,z);const l=[];for(let i=0;i<95;i++)l.push([x+rr(-w/2,w/2),y+.1+Math.pow(rnd(),1.6)*.24,z+rr(-.12,.17)]);for(let i=0;i<50;i++){l.push([x+rr(-w/2,w/2),y-rnd()*.42,z+.15+rnd()*.05])}leaves(l,.17)}

const font=new Font(new TTFLoader().parse(anton.buffer.slice(anton.byteOffset,anton.byteOffset+anton.byteLength)));
const volt=mat({color:0xb4cc10,emissive:0xe7fd2e,roughness:.35},{emis:'totalEmissiveRadiance*=1.25;'}),white=mat({color:0xd8dde0,emissive:0xf2f6f8,roughness:.4},{emis:'totalEmissiveRadiance*=.80;'}),side=mat({color:0x2a3208,emissive:0x59640a,roughness:.4},{emis:'totalEmissiveRadiance*=.30;'}),sideW=mat({color:0x59646c,roughness:.4});
function word(t,w,hmax,hot){const g=new TextGeometry(t,{font,size:1,depth:.20,curveSegments:6,bevelEnabled:true,bevelSize:.012,bevelThickness:.02,bevelSegments:3});g.computeBoundingBox();const b=g.boundingBox,s=Math.min(w/(b.max.x-b.min.x),hmax/(b.max.y-b.min.y));g.translate(-(b.max.x+b.min.x)/2,-b.min.y,0);g.scale(s,s,Math.min(1,s));const m=new THREE.Mesh(g,hot?[volt,side]:[white,sideW]);m.castShadow=m.receiveShadow=true;g.computeBoundingBox();m.userData.h=g.boundingBox.max.y-g.boundingBox.min.y;m.visible=false;scene.add(m);return m}
