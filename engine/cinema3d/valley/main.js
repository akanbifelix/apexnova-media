import * as THREE from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const Q=new URLSearchParams(location.search),FILM=Q.has('film');
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646},rr=(a,b)=>a+(b-a)*rnd();
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
// ---------- noise ----------
const P=new Uint8Array(512);{const p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(rnd()*(i+1));[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)P[i]=p[i&255]}
const GX=[],GY=[];for(let i=0;i<256;i++){const a=i/256*Math.PI*2;GX.push(Math.cos(a));GY.push(Math.sin(a))}
function n2(x,y,per=256){let X=Math.floor(x),Y=Math.floor(y);const fx=x-X,fy=y-Y,m=v=>((v%per)+per)%per&255;const x0=m(X),x1=m(X+1),y0=m(Y),y1=m(Y+1);const u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
 const g=(a,b,dx,dy)=>{const h=P[P[a]+b];return GX[h]*dx+GY[h]*dy};return 1.45*mix(mix(g(x0,y0,fx,fy),g(x1,y0,fx-1,fy),u),mix(g(x0,y1,fx,fy-1),g(x1,y1,fx-1,fy-1),u),v)}
const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*n2(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
const ridged=(x,y,o=6)=>{let s=0,a=.55,w=1;for(let i=0;i<o;i++){let n=1-Math.abs(n2(x,y));n*=n;s+=n*a*w;w=cl(n*1.7);x=x*2.07+31;y=y*2.07+11;a*=.5}return s};
const peak=(x,z)=>{const wx=x+fbm(x*.006,z*.006+5,3)*46,wz=z+fbm(x*.006+9,z*.006,3)*46;let s=0,a=1,w=1,X=wx*.0036+2.2,Z=wz*.0036+1.3;const G=[1,.44,.19,.075,.030,.013];for(let i=0;i<6;i++){const q=n2(X,Z);let n=1-Math.sqrt(q*q+.004)*1.15;n=Math.max(0,n);n=n*n;s+=n*G[i]*w;w=cl(mix(.35,1.15,n));X=X*2.13+31;Z=Z*2.13+11}s=s<1.05?s:1.05+(s-1.05)*.55;return s*158-50};
// ---------- land ----------
const FALL=11,CAB={x:-14.2,z:-11,y:1.25};
function lakeD(x,z){const r=Math.hypot((x-6)/27,(z+17)/50);let d=(r-1)*(z<-40?30:36)+n2(x*.06,z*.06)*4+n2(x*.21,z*.21)*1.1;const c=12.5-Math.hypot(x+15.7,z+11);const k=cl(.5+.5*(d-c)/4);return mix(c,d,k)+4*k*(1-k)}
function H(x,z){const d=lakeD(x,z);let h=d<0?-4.6*(1-Math.exp(d*.16)):.95*(1-Math.exp(-d*.3))+d*.022+(fbm(x*.045,z*.045,4)+.15)*2.2*ss(3,24,d);
 const side=ss(34,150,Math.abs(x-4));h+=side*(34+34*fbm(x*.012+5,z*.012,4));
 h+=ss(-62,-170,z)*(20+16*fbm(x*.014,z*.014+3,4))*(1-ss(-10,4,x)*(1-ss(50,75,x))*ss(-130,-90,z));
 const pl=ss(-24,-9,x)*(1-ss(48,72,x));h=mix(h,Math.max(h,28+fbm(x*.05,z*.05,3)*4),pl*ss(-73,-86,z));
 const m=ss(-120,-430,z);if(m>0)h+=m*(peak(x,z));
 const c=1-ss(5,10.5,Math.hypot(x-CAB.x,z-CAB.z));return mix(h,CAB.y,c)}
const steep=(x,z)=>{const e=.8,a=H(x+e,z)-H(x-e,z),b=H(x,z+e)-H(x,z-e);return 1-1/Math.sqrt(1+(a*a+b*b)/(4*e*e))};
// ---------- textures (all drawn here) ----------
function noiseTex(){const S=512,d=new Uint8Array(S*S*4);const f=(x,y,p,o)=>{let s=0,a=.55;for(let i=0;i<o;i++){s+=a*n2(x*p,y*p,p);p*=2;a*=.52}return s};
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=i/S,y=j/S,k=(j*S+i)*4;d[k]=255*cl(.5+f(x,y,4,6)*.62);d[k+1]=255*cl(.5+f(x+.37,y+.11,8,5)*.62);d[k+2]=255*cl(.5+f(x+.7,y+.3,32,3)*.7);let r=0,a=.6,p=6;for(let o=0;o<4;o++){r+=a*(1-Math.abs(n2(x*p,y*p,p))*1.6);p*=2;a*=.45}d[k+3]=255*cl(r-.1)}
 const t=new THREE.DataTexture(d,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
function normTex(){const S=256,h=new Float32Array(S*S),d=new Uint8Array(S*S*4);for(let j=0;j<S;j++)for(let i=0;i<S;i++){let s=0,a=.6,p=6;for(let o=0;o<4;o++){s+=a*n2(i/S*p,j/S*p*1.0,p);p*=2;a*=.5}h[j*S+i]=s}
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=j*S+i,X=(h[j*S+(i+1)%S]-h[j*S+(i+S-1)%S])*9,Y=(h[((j+1)%S)*S+i]-h[((j+S-1)%S)*S+i])*9;d[k*4]=128+cl(X,-1,1)*127;d[k*4+1]=128+cl(Y,-1,1)*127;d[k*4+2]=255;d[k*4+3]=255}
 const t=new THREE.DataTexture(d,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
function branchTex(){const w=512,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.lineCap='round';
 const needles=(x0,y0,x1,y1,len,n)=>{for(let i=0;i<n;i++){const t=i/n,x=mix(x0,x1,t),y=mix(y0,y1,t),a=Math.atan2(y1-y0,x1-x0),s=i%2?1:-1,b=a+s*rr(.45,1.05),l=len*rr(.7,1.15)*(1-t*.35);const v=rr(.55,1.1);g.strokeStyle=`rgb(${46*v|0},${78*v|0},${40*v|0})`;g.lineWidth=rr(1.8,3);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(b)*l,y+Math.sin(b)*l);g.stroke()}};
 const stem=(x0,y0,x1,y1,wd)=>{g.strokeStyle='#4a3524';g.lineWidth=wd;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};
 for(let i=0;i<17;i++){const t=.05+i/17*.88,x=t*w,s=i%2?1:-1,L=(1-t)*150+34,a=s*rr(.6,.85),x1=x+Math.cos(a)*L,y1=h/2+Math.sin(a)*L*.95;stem(x,h/2,x1,y1,3);needles(x,h/2,x1,y1,20,Math.round(L*.75))}
 stem(0,h/2,w*.95,h/2,6);needles(10,h/2,w*.97,h/2,26,190);
 const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=38;d[i+1]=62;d[i+2]=32}
 const t=new THREE.DataTexture(new Uint8Array(d.buffer),w,h);t.colorSpace=THREE.SRGBColorSpace;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
function woodTex(base,dark,rep=1){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,256);for(let i=0;i<420;i++){g.strokeStyle=rnd()<.6?dark:'rgba(255,214,160,.10)';g.globalAlpha=rr(.08,.4);g.lineWidth=rr(.6,2.6);const y=rr(0,256);g.beginPath();g.moveTo(0,y);g.bezierCurveTo(80,y+rr(-5,5),170,y+rr(-5,5),256,y);g.stroke()}g.globalAlpha=1;for(let i=0;i<5;i++){g.fillStyle=dark;g.globalAlpha=.5;g.beginPath();g.ellipse(rr(0,256),rr(0,256),7,3.5,0,0,7);g.fill()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(rep,rep);t.anisotropy=4;return t}
// ---------- renderer / shared uniforms ----------
const SUN=new THREE.Vector3(-.80,.30,-.52).normalize();
const R=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:FILM});
document.getElementById('v').appendChild(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(58,1,.1,2400);
const U={uN:{value:noiseTex()},uNrm:{value:normTex()},uT:{value:0},uSun:{value:SUN},uGlow:{value:1}};
const COMMON=`uniform sampler2D uN,uNrm;uniform float uT,uGlow;uniform vec3 uSun;
vec3 airCol(vec3 rd){float s=pow(max(dot(rd,uSun),0.),3.);return mix(vec3(.30,.41,.62),vec3(1.25,.70,.36),clamp(s*.95+.04,0.,1.));}
vec3 air(vec3 c,vec3 wp){vec3 rd=wp-cameraPosition;float d=length(rd);rd/=d;vec3 fc=airCol(rd);
 float f=1.-exp(-pow(max(d-62.,0.)*.0026,1.05)*exp(-max(wp.y,0.)*.0032));c=mix(c,fc,f*.86);
 float n=texture2D(uN,wp.xz*.011+vec2(uT*.0035,0.)).r*.65+texture2D(uN,wp.xz*.037-vec2(uT*.005,0.)).g*.35;
 float m=exp(-max(wp.y,0.)*.30)*smoothstep(38.,125.,d)*smoothstep(-150.,-95.,wp.z)*smoothstep(.36,.68,n);
 return mix(c,mix(vec3(.50,.54,.66),vec3(1.15,.80,.55),clamp(pow(max(dot(rd,uSun),0.),2.)+.22,0.,1.)),m*.62);}
`;
const FOL=THREE.ShaderChunk.lights_lambert_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
`reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
 float bk=saturate(-dot(geometryNormal,directLight.direction)),fw=pow(saturate(dot(-geometryViewDir,directLight.direction)),3.);
 reflectedLight.directDiffuse += directLight.color*BRDF_Lambert(material.diffuseColor)*vec3(1.3,1.12,.42)*TRANS*(bk*.75+fw*1.5+.10);`);
let mid=0;
function mat(o,{vpars='',vert='',fpars='',color='',normal='',emis='',trans=0,cast=null}={}){const m=new THREE.MeshLambertMaterial(o),key='m'+mid++;m.customProgramCacheKey=()=>key;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader='varying vec3 vWP;varying vec3 vWN;uniform float uT;\n'+vpars+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vert).replace('#include <project_vertex>',`vec4 wq=vec4(transformed,1.);vec3 wn=objectNormal;
#ifdef USE_INSTANCING
 wq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;
#endif
 vWP=(modelMatrix*wq).xyz;vWN=mat3(modelMatrix)*wn;
#include <project_vertex>`);
  s.fragmentShader='varying vec3 vWP;varying vec3 vWN;\n'+COMMON+(trans?`\n#define TRANS ${trans.toFixed(2)}\n`:'')+fpars+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+color).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normal).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+emis).replace('#include <opaque_fragment>','outgoingLight=air(outgoingLight,vWP);\n#include <opaque_fragment>');
  if(trans)s.fragmentShader=s.fragmentShader.replace('#include <lights_lambert_pars_fragment>',FOL)};return m}
const BUMP=`vec3 bmp(vec3 p,vec3 N,float h){vec3 a=dFdx(p),b=dFdy(p);vec3 r1=cross(b,N),r2=cross(N,a);float det=dot(a,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*N-g);}\n`;
// ---------- light ----------
const skyJS=d=>{const h=Math.max(d.y,0),s=Math.max(d.dot(SUN),0),k=Math.pow(h,.45),w=Math.pow(s,4)*.75*(1-h*.8);const a=[.55,.56,.66],b=[.085,.20,.47],q=[1.5,.75,.32];return a.map((v,i)=>{let c=mix(v,b[i],k);c=mix(c,q[i],w);return d.y<0?c*.22:c})};
{const sh=new THREE.SphericalHarmonics3(),N=900,b=[];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996,d=new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r),c=skyJS(d);THREE.SphericalHarmonics3.getBasisAt(d,b);for(let k=0;k<9;k++){sh.coefficients[k].x+=c[0]*b[k]*4*Math.PI/N;sh.coefficients[k].y+=c[1]*b[k]*4*Math.PI/N;sh.coefficients[k].z+=c[2]*b[k]*4*Math.PI/N}}scene.add(new THREE.LightProbe(sh,1.0))}
const sun=new THREE.DirectionalLight(new THREE.Color(1,.60,.29),9.5);sun.position.copy(SUN).multiplyScalar(170).add(new THREE.Vector3(0,0,-15));sun.target.position.set(0,0,-15);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-80,right:80,top:58,bottom:-42,near:10,far:330});sun.shadow.bias=-.0006;sun.shadow.normalBias=.10;sun.shadow.radius=2.2;scene.add(sun,sun.target);
// ---------- sky ----------
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 d;${COMMON}
void main(){vec3 r=normalize(d);float h=max(r.y,0.),s=max(dot(r,uSun),0.);vec3 c=mix(vec3(.55,.56,.66),vec3(.085,.20,.47),pow(h,.45));c=mix(c,vec3(1.5,.75,.32),pow(s,4.)*.75*(1.-h*.8));
 vec2 u=r.xz/(r.y+.16);vec2 q=u*vec2(.055,.13)+vec2(uT*.0006,0.);float n=texture2D(uN,q).r*.62+texture2D(uN,q*2.7+.3).g*.28+texture2D(uN,q*7.).b*.12;float n2=texture2D(uN,q+uSun.xz*.022).r*.62+texture2D(uN,q*2.7+.3+uSun.xz*.05).g*.28+.06;
 float k=smoothstep(.50,.72,n)*smoothstep(.02,.16,r.y);float lit=clamp(.55+(n-n2)*3.2,0.,1.);vec3 cc=mix(vec3(.36,.38,.52),vec3(1.7,.98,.60),lit*(.45+.55*pow(s,1.5)));c=mix(c,cc,k*.8);c+=vec3(1.4,.8,.4)*pow(s,40.)*.6;gl_FragColor=vec4(c,1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(1000,40,24),skyMat);sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
// ---------- ground ----------
{const N=560,pos=new Float32Array((N+1)*(N+1)*3),idx=new Uint32Array(N*N*6);let k=0;for(let j=0;j<=N;j++){const v=j/N,z=66-(125*v+780*v*v*v);for(let i=0;i<=N;i++){const u=i/N*2-1,x=3+Math.sign(u)*(54*Math.abs(u)+640*Math.pow(Math.abs(u),3.2));pos[k++]=x;pos[k++]=H(x,z);pos[k++]=z}}
 k=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;idx[k++]=a;idx[k++]=a+1;idx[k++]=a+N+1;idx[k++]=a+1;idx[k++]=a+N+2;idx[k++]=a+N+1}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(idx,1));g.computeVertexNormals();if(g.attributes.normal.getY(100)<0){for(let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t}g.computeVertexNormals()}
 const m=mat({},{fpars:BUMP+'float gH;\n',color:`vec3 gn=normalize(vWN);float st=1.-gn.y,dd=length(vWP-cameraPosition);vec2 sd=vec2(vWP.x*.8+vWP.z*.6,vWP.y*1.1);
 vec4 A=texture2D(uN,vWP.xz*.0072),B=texture2D(uN,vWP.xz*.061),C=texture2D(uN,vWP.xz*.53),S1=texture2D(uN,sd*.021),S2=texture2D(uN,sd*.13);
 vec3 grass=mix(vec3(.045,.066,.014),vec3(.135,.125,.030),clamp(A.r*.9+B.g*.7-.3,0.,1.))*(.55+.9*C.b);vec3 moss=vec3(.05,.075,.02)*(.6+.8*B.r);
 float rk=mix(B.a,S1.a,smoothstep(.2,.5,st));vec3 rock=mix(vec3(.075,.078,.088),vec3(.27,.245,.225),rk*.75+S2.r*.4-.1)*(.65+.6*C.g);
 float rm=smoothstep(.17,.36,st+(B.r-.5)*.22+(A.g-.5)*.12);vec3 col=mix(mix(grass,moss,smoothstep(.5,.75,B.g)),rock,rm);
 float hi=smoothstep(34.,62.,vWP.y+(A.r-.5)*26.);col=mix(col,rock*.95,hi*.8);
 float sn=smoothstep(44.,78.,vWP.y+(A.g-.5)*40.+(B.r-.5)*12.)*smoothstep(.50,.33,st+(B.a-.5)*.13+(S1.r-.5)*.20);col=mix(col,vec3(.80,.84,.92),sn);
 float peb=smoothstep(.75,.18,vWP.y+(C.r-.5)*.5);vec3 pc=mix(vec3(.035,.036,.038),vec3(.20,.185,.165),C.a*C.a)*(.5+B.g);col=mix(col,pc,peb*(1.-rm));float wet=smoothstep(.34,.0,vWP.y);col*=mix(1.,.36,wet);
 if(vWP.y<0.)col*=exp(vWP.y*.6);
 diffuseColor.rgb=col;gH=C.r*.10*smoothstep(60.,10.,dd)+B.a*.45*rm*smoothstep(200.,60.,dd)+(S1.a*3.4+S2.a*.7)*rm*smoothstep(90.,260.,dd)*(1.-sn*.9)+A.a*0.;`,normal:'normal=bmp(-vViewPosition,normal,gH);'});
 const o=new THREE.Mesh(g,m);o.receiveShadow=true;o.castShadow=false;o.frustumCulled=false;scene.add(o)}
// ---------- cliff ----------
const topY=x=>28.5+fbm(x*.11,3,3)*7-2.6*Math.exp(-Math.pow((x-FALL)/3.4,2));
const cliffZ=(x,y)=>{const e=(x-19)/39;return -68.5-Math.pow(Math.abs(e),4)*17+ (ridged(x*.062+3,y*.022,3)-.5)*8.5+(ridged(x*.17,y*.05+7,3)-.5)*3.4+fbm(x*.28,y*.55,3)*1.5+Math.sin(y*.75+fbm(x*.09,y*.07,2)*5)*.5-(y*.10)-3.2*Math.exp(-Math.pow((x-FALL)/3.8,2))};
{const NX=330,NY=170,g=new THREE.PlaneGeometry(1,1,NX,NY),p=g.attributes.position;for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const k=j*(NX+1)+i,x=-18+i/NX*78,v=1-j/NY,T=topY(x);let y,z;if(v<.86){y=mix(-2.5,T,v/.86);z=cliffZ(x,y)}else{const w=(v-.86)/.14;y=T+Math.sin(w*Math.PI)*.8-w*w*2.4+fbm(x*.5,w*3,2)*.7;z=mix(cliffZ(x,T),-90,w)}p.setXYZ(k,x,y,z)}g.computeVertexNormals();
 const m=mat({side:THREE.DoubleSide},{fpars:BUMP+'float gH;\n',color:`vec3 gn=normalize(vWN);vec2 q=vec2(vWP.x+vWP.z*.7,vWP.y);vec4 A=texture2D(uN,q*vec2(.021,.013)),B=texture2D(uN,q*vec2(.085,.045)),C=texture2D(uN,q*.42),D=texture2D(uN,vec2(q.x*.012,q.y*.085));
 vec3 col=mix(vec3(.060,.062,.072),vec3(.34,.285,.235),clamp(B.a*.55+A.r*.5+D.g*.35-.35,0.,1.))*(.55+.8*C.g);col*=mix(.45,1.,smoothstep(.25,.62,B.a+C.a*.25));
 float lg=smoothstep(.22,.60,gn.y+(C.r-.5)*.4);col=mix(col,vec3(.055,.075,.022)*(.6+C.b),lg*.9);
 float w=exp(-pow((vWP.x-${FALL}.)/5.5,2.))+smoothstep(2.2,.0,vWP.y);col*=mix(1.,.34,clamp(w,0.,1.));diffuseColor.rgb=col;gH=B.a*.9+C.a*.22+A.a*1.2;`,normal:'normal=bmp(-vViewPosition,normal,gH);'});
 const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)}
// ---------- waterfall ----------
const fallZ=y=>{let z=-1e9;for(let k=-3;k<=3;k++)z=Math.max(z,cliffZ(FALL+k*.8,y));return z+.35};
{const NY=60,g=new THREE.PlaneGeometry(1,1,10,NY),p=g.attributes.position,T=topY(FALL)+.3;for(let j=0;j<=NY;j++)for(let i=0;i<=10;i++){const v=j/NY,y=mix(T,-.3,v),w=mix(1.7,3.3,v),u=i/10*2-1;p.setXYZ(j*11+i,FALL+u*w+n2(v*2,9)*.25,y,mix(fallZ(y),Math.max(fallZ(y),fallZ(T)),.7)+(1-u*u)*.7+v*.9)}
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:U,vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`varying vec2 u;varying vec3 w;${COMMON}
 void main(){float fall=pow(1.-u.y,.75);float a=texture2D(uN,vec2(u.x*.95,-fall*.30+uT*.17)).a,b=texture2D(uN,vec2(u.x*2.3+.2,-fall*.42+uT*.26)).g,c=texture2D(uN,vec2(u.x*4.6,-fall*.16+uT*.12)).b,k2=texture2D(uN,vec2(u.x*.35,-fall*.9+uT*.42)).r;float s=a*.42+b*.46+c*.42+(k2-.5)*.5;float ed=texture2D(uN,vec2(u.y*1.4+uT*.1,.3)).g*.22;float e=smoothstep(ed*.6,.16+ed,u.x)*smoothstep(1.-ed*.6,.84-ed,u.x);float al=smoothstep(.42,.80,s)*e*smoothstep(1.,.985,u.y);vec3 col=mix(vec3(.20,.28,.40),vec3(1.05,1.0,.98),smoothstep(.50,.98,s));gl_FragColor=vec4(air(col,w),al*.96);}`});scene.add(new THREE.Mesh(g,m))}
// ---------- soft mist cards ----------
const mists=[];
{const m0=(op,sc)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,op:{value:op},sc:{value:sc}},vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`varying vec2 u;varying vec3 w;uniform float op,sc;${COMMON}
 void main(){float n=texture2D(uN,w.xy*vec2(.012,.05)*sc+vec2(uT*.006,w.z*.13)).r*.6+texture2D(uN,w.xy*vec2(.04,.11)*sc-vec2(uT*.009,0.)).g*.4;vec2 q=u*2.-1.;float e=smoothstep(1.,.15,abs(q.x))*smoothstep(0.,.18,u.y)*smoothstep(1.,.25,u.y);float a=smoothstep(.34,.74,n)*e*op;a*=smoothstep(8.,30.,length(w-cameraPosition));vec3 rd=normalize(w-cameraPosition);gl_FragColor=vec4(mix(vec3(.56,.60,.72),vec3(1.25,.86,.58),clamp(pow(max(dot(rd,uSun),0.),1.5)+.2,0.,1.)),a);}`});
 for(let i=0;i<11;i++){const z=-62+i*6.6,o=new THREE.Mesh(new THREE.PlaneGeometry(46,rr(3,5.5)),m0(mix(.62,.16,i/10),1));o.position.set(6+rr(-5,5),rr(1.2,1.9),z);scene.add(o);mists.push(o)}
 for(let i=0;i<3;i++){const o=new THREE.Mesh(new THREE.PlaneGeometry(13+i*4,9+i*2),m0(.85,2.2));o.position.set(FALL,3+i*.6,-61+i*1.6);scene.add(o);mists.push(o)}}
// ---------- trees ----------
const BT=branchTex();
function treeGeo(rings,per,wide){const pos=[],nor=[],uv=[],col=[],ix=[];const card=(a,y,len,droop,wd,roll,ao)=>{const c=Math.cos(a),s=Math.sin(a),b=pos.length/3;[[0,0],[.5,-.12],[1,-.5]].forEach(([t,dr],k)=>{const r=.012+len*t,yy=y+dr*droop*len+(k==1?.02*len:0);for(const e of[-1,1]){const w=wd*len*.5*e;pos.push(c*r-s*w,yy+roll*w-Math.abs(w)*.18,s*r+c*w);const n=new THREE.Vector3(c*.75-s*e*.35,.62,s*.75+c*e*.35).normalize();nor.push(n.x,n.y,n.z);uv.push(t,.5+e*.5);const v=mix(.30,1.05,Math.pow(t,.8))*ao;col.push(v,v,v)}if(k<2){const q=b+k*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}})};
 for(let r=0;r<rings;r++){const f=r/(rings-1),y=mix(.09,.97,Math.pow(f,.92)),L=wide*mix(1,.07,Math.pow(f,.82))*rr(.86,1.12);for(let k=0;k<per;k++)card(k/per*6.283+r*2.4+rr(-.3,.3),y+rr(-.012,.012),L*rr(.8,1.12),mix(1.0,.1,f),.66,rr(-.3,.3),mix(.72,1.1,f))}
 for(let k=0;k<3;k++){const a=k*2.1,b=pos.length/3,w=.022;[[-w,.92],[w,.92],[-w,1.03],[w,1.03]].forEach(([e,y],i)=>{pos.push(Math.cos(a)*e,y,Math.sin(a)*e);nor.push(0,.7,.7);uv.push(i>1?1:.55,i%2);col.push(1,1,1)});ix.push(b,b+1,b+2,b+1,b+3,b+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);return g}
const WIND=`{vec3 ip=vec3(0.);
#ifdef USE_INSTANCING
 ip=instanceMatrix[3].xyz;
#endif
 float ph=ip.x*.35+ip.z*.27;`;
const treeM=mat({map:BT,vertexColors:true,side:THREE.DoubleSide,alphaTest:.42},{trans:.55,vert:WIND+'transformed.x+=sin(uT*1.1+ph)*.006*position.y*position.y+sin(uT*2.7+ph+position.y*9.)*.0016*length(position.xz)*6.;}',color:`{vec2 dx=dFdx(vMapUv*vec2(512.,256.)),dy=dFdy(vMapUv*vec2(512.,256.));float l=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));diffuseColor.a*=1.+l*.42;diffuseColor.rgb*=1.5;diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,.74);}`});
const treeDM=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:BT,alphaTest:.3,side:THREE.DoubleSide});
const bark=mat({color:0x3a2a1e});const M=new THREE.Matrix4(),QT=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),SC=new THREE.Vector3(),CO=new THREE.Color();
const put=(im,i,x,y,z,s,ry,tilt=0,sy=1)=>{E.set(rr(-tilt,tilt),ry,rr(-tilt,tilt));M.compose(V.set(x,y,z),QT.setFromEuler(E),SC.set(s,s*sy,s));im.setMatrixAt(i,M)};
const okTree=(x,z)=>{if(z>-16&&x>-24.5&&x<44)return false;if(Math.hypot(x-CAB.x,z-CAB.z)<8.5)return false;if(x>-20&&x<62&&z<-55&&z>-91)return false;if(Math.abs(x-FALL)<4.5&&z>-135&&z<-50)return false;if(lakeD(x,z)<2.4)return false;const h=H(x,z);return h>.75&&h<64+n2(x*.03,z*.03)*14&&steep(x,z)<.30};
const near=[],far=[];let tries=0;while(near.length<900&&tries++<60000){const x=rr(-95,95),z=rr(-140,42);if(okTree(x,z)&&fbm(x*.03,z*.03+40,2)>-.22)near.push([x,z])}
tries=0;while(far.length<3400&&tries++<90000){const z=-140-Math.pow(rnd(),1.3)*220,x=rr(-1,1)*(150-z*.55);if(okTree(x,z)&&fbm(x*.02,z*.02+40,3)>-.12)far.push([x,z])}
// hand placed trees that frame the cabin
[[-23,-16,13],[-20,-21,15],[-14,-22,12.5],[-25,-10,14],[-9,-22.5,10.5],[-27,-2,12],[-22,-25,16]].forEach(t=>{let[x,z,h]=t;while(lakeD(x,z)<2.2||H(x,z)<.7){x-=.4;z-=.1}near.push([x,z,h])});
{const G=[treeGeo(26,8,.235),treeGeo(25,7,.20),treeGeo(24,8,.265)],F=[treeGeo(13,5,.24),treeGeo(12,5,.21)];
 const lay=(list,geos,cs)=>geos.forEach((g,gi)=>{const l=list.filter((_,i)=>i%geos.length===gi),im=new THREE.InstancedMesh(g,treeM,l.length),tk=cs?new THREE.InstancedMesh(new THREE.CylinderGeometry(.004,.017,.96,6).translate(0,.46,0),bark,l.length):null;
  l.forEach(([x,z,h],i)=>{const s=h||rr(7.5,14.5)*(1+n2(x*.05,z*.05)*.25),y=H(x,z)-.18,a=rnd()*6.28;put(im,i,x,y,z,s,a,.03,rr(.95,1.12));if(tk){im.getMatrixAt(i,M);tk.setMatrixAt(i,M)}const v=rr(.7,1.15);im.setColorAt(i,CO.setRGB(v*rr(.9,1.2),v,v*rr(.8,1)))});
  im.castShadow=cs;im.receiveShadow=cs;im.customDepthMaterial=treeDM;im.frustumCulled=false;scene.add(im);if(tk){tk.castShadow=true;tk.frustumCulled=false;scene.add(tk)}});lay(near,G,true);lay(far,F,false)}
// ---------- meadow ----------
const small=[];
function tuft(n,h,sp,curl){const pos=[],nor=[],col=[],ix=[];for(let b=0;b<n;b++){const a=rnd()*6.283,r=Math.sqrt(rnd())*sp,x0=Math.cos(a)*r,z0=Math.sin(a)*r,l=h*rr(.55,1.15),d=rnd()*6.283,cv=curl*rr(.4,1.3)*l,w=rr(.010,.019),px=-Math.sin(d),pz=Math.cos(d),B=pos.length/3;for(let k=0;k<4;k++){const t=k/3,ww=w*(1-t*t*.98),cx=x0+Math.cos(d)*cv*t*t,cz=z0+Math.sin(d)*cv*t*t,y=l*t*(1-.18*curl*t);for(const e of[-1,1]){pos.push(cx+px*ww*e,y,cz+pz*ww*e);const nn=new THREE.Vector3(Math.cos(d)*-.6+px*e*.3,.65,Math.sin(d)*-.6+pz*e*.3).normalize();nor.push(nn.x,nn.y,nn.z);const v=mix(.22,1.12,t);col.push(v,v,v*mix(1,.75,t))}if(k<3){const q=B+k*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);return g}
const GW=WIND+'float g=sin(uT*1.6+ph*1.4)*.5+sin(uT*3.1+ph*3.)*.2+.25;transformed.x+=g*.22*position.y*position.y*1.6;transformed.z+=g*.06*position.y;}';
const grassM=mat({vertexColors:true,side:THREE.DoubleSide},{trans:.62,vert:GW});
const meadow=(x,z)=>lakeD(x,z)>1.0&&H(x,z)>.42&&Math.hypot(x-CAB.x,z-CAB.z)>5.4;
{const geos=[tuft(16,.42,.16,.55),tuft(20,.30,.20,.8),tuft(11,.62,.12,.45),tuft(14,.36,.24,1.0)];const N=22000,li=geos.map(()=>[]);let c=0,t=0;while(c<N&&t++<200000){const k=Math.pow(rnd(),1.45),z=mix(51,-26,k),half=mix(8,34,k),x=rr(-half,half)*1.25;if(!meadow(x,z))continue;const d=fbm(x*.11,z*.11+9,3);if(d<-.32)continue;li[Math.floor(cl(.5+d*1.1+rr(-.35,.35),0,.999)*4)].push([x,z,d]);c++}
 li.forEach((l,gi)=>{const im=new THREE.InstancedMesh(geos[gi],grassM,l.length);l.forEach(([x,z,d],i)=>{put(im,i,x,H(x,z)-.02,z,rr(.75,1.35)*(1+(51-z)*.006),rnd()*6.28,.1);const y=cl(.35+d+rr(-.25,.25));im.setColorAt(i,CO.setRGB(mix(.055,.185,y),mix(.115,.180,y),mix(.030,.048,y)))});im.receiveShadow=true;im.frustumCulled=false;scene.add(im);small.push(im)})}
function flower(pet,len,w,cup,stem,rows=1){const pos=[],nor=[],col=[],ix=[];const quad=(a,b,c,d,n,k)=>{const B=pos.length/3;[a,b,c,d].forEach((p,i)=>{pos.push(...p);nor.push(...n);col.push(...k[i])});ix.push(B,B+1,B+2,B+1,B+3,B+2)};const W3=[1,1,1],G3=[-1,0,0];
 for(let s=0;s<2;s++){const a=s*1.57,c=Math.cos(a)*.006,q=Math.sin(a)*.006;quad([-c,0,-q],[c,0,q],[-c,stem,-q],[c,stem,q],[0,.5,.8],[G3,G3,G3,G3])}
 for(let r=0;r<rows;r++)for(let i=0;i<pet;i++){const a=(i+r*.5)/pet*6.283,c=Math.cos(a),s=Math.sin(a),L=len*(1-r*.3),y=stem+r*.012,m=.55;const n=new THREE.Vector3(-c*cup,1,-s*cup).normalize().toArray();const at=(t,e,up)=>[c*L*t-s*w*e,y+up,s*L*t+c*w*e];quad(at(.08,-.3,0),at(.08,.3,0),at(m,-1,cup*L*.35),at(m,1,cup*L*.35),n,[[.8,.8,.8],[.8,.8,.8],W3,W3]);quad(at(m,-1,cup*L*.35),at(m,1,cup*L*.35),at(1,-.35,cup*L),at(1,.35,cup*L),n,[W3,W3,W3,W3])}
 const cc=[0,-1,0];for(let i=0;i<6;i++){const a=i/6*6.283,b=(i+1)/6*6.283,R=len*.24,y=stem+.012;quad([0,y+.012,0],[0,y+.012,0],[Math.cos(a)*R,y,Math.sin(a)*R],[Math.cos(b)*R,y,Math.sin(b)*R],[0,1,0],[cc,cc,cc,cc])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);return g}
{const fm=mat({side:THREE.DoubleSide},{trans:1.15,vpars:'attribute vec3 aC;varying vec3 vC;\n',vert:'vC=aC;'+GW,fpars:'varying vec3 vC;\n',color:'if(vC.x<-.5)diffuseColor.rgb=vec3(.07,.12,.03);else if(vC.y<-.5)diffuseColor.rgb=vec3(.55,.30,.02);else diffuseColor.rgb*=vC;'});
 const K=[[flower(11,.055,.0125,.10,.40),[[.86,.84,.78]],900],[flower(5,.050,.026,.55,.46),[[.80,.10,.035],[.85,.22,.03]],620],[flower(6,.036,.015,.35,.36,2),[[.30,.16,.62],[.42,.20,.66],[.16,.22,.68]],820],[flower(5,.034,.019,.25,.33),[[.88,.55,.03]],700]];
 K.forEach(([g,cols,n],gi)=>{const l=[];let t=0;while(l.length<n&&t++<60000){const k=Math.pow(rnd(),1.6),z=mix(49.4,20,k),h=mix(5,26,k),x=rr(-h,h);if(!meadow(x,z)||fbm(x*.16+gi*13,z*.16,2)<.02)continue;l.push([x,z])}const im=new THREE.InstancedMesh(g,fm,l.length);l.forEach(([x,z],i)=>{put(im,i,x,H(x,z)-.02,z,rr(.85,1.5),rnd()*6.28,.22);const c=cols[Math.floor(rnd()*cols.length)],v=rr(.8,1.15);im.setColorAt(i,CO.setRGB(c[0]*v,c[1]*v,c[2]*v))});im.receiveShadow=true;im.frustumCulled=false;scene.add(im);small.push(im)})}
// ---------- stones ----------
{const G=[1,2,3].map(s=>{const g=new THREE.IcosahedronGeometry(1,4),p=g.attributes.position;for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i).normalize();const r=1+n2(V.x*1.3+s*9,V.y*1.3+V.z*1.7)*.42+n2(V.x*3+V.z*2.2,V.y*3+s*5)*.16;p.setXYZ(i,V.x*r*1.2,V.y*r*.68,V.z*r)}g.computeVertexNormals();return g});
 const sm=mat({},{fpars:BUMP+'float gH;\n',color:`vec2 q=vWP.xz+vWP.y*vec2(.7,.4);vec4 B=texture2D(uN,q*.35),C=texture2D(uN,q*1.6);vec3 c=mix(vec3(.05,.052,.058),vec3(.25,.23,.205),B.a*.6+C.g*.4)*diffuseColor.rgb;c=mix(c,vec3(.05,.075,.018),smoothstep(.55,.95,normalize(vWN).y+(B.r-.5)*.7)*.65*smoothstep(.3,.9,vWP.y));c*=mix(.34,1.,smoothstep(.05,.38,vWP.y));diffuseColor.rgb=c;gH=C.a*.05+B.a*.07;`,normal:'normal=bmp(-vViewPosition,normal,gH);'});
 const L=[[],[],[]];let c=0,t=0;while(c<760&&t++<80000){const x=rr(-40,46),z=rr(-66,46),d=lakeD(x,z);if(d>-1.6&&d<1.5&&Math.hypot(x-CAB.x,z-CAB.z)>7){L[c++%3].push([x,z,Math.pow(rnd(),3)*.85+.10])}}
 for(let i=0;i<60;i++){const x=rr(-13,40),z=cliffZ(x,0)+rr(-.5,3.4);L[i%3].push([x,z,rr(.5,2.0),1])}for(let i=0;i<26;i++){const z=rr(33,44),x=rr(-1,1)*(51-z)*.6;if(meadow(x,z))L[i%3].push([x,z,rr(.12,.42)])}
 L.forEach((l,i)=>{const im=new THREE.InstancedMesh(G[i],sm,l.length);l.forEach(([x,z,s,cl0],k)=>{put(im,k,x,Math.max(H(x,z),cl0?-.6:-9)-s*.12,z,s,rnd()*6.28,.25);const v=rr(.7,1.2);im.setColorAt(k,CO.setRGB(v,v,v))});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im)})}
// ---------- cabin + dock ----------
const cabin=new THREE.Group();cabin.position.set(CAB.x,CAB.y,CAB.z);cabin.rotation.y=.30;scene.add(cabin);
const logM=mat({map:woodTex('#8a5a34','#2c170a',1)}),plankM=mat({map:woodTex('#6d5038','#20130a',1)}),roofM=mat({map:woodTex('#4a4038','#15100c',2)}),stoneM=mat({},{color:`vec4 B=texture2D(uN,vec2(vWP.x+vWP.z,vWP.y)*.6);diffuseColor.rgb=mix(vec3(.05),vec3(.26,.235,.21),B.a);`});
const glowM=(c,k)=>mat({color:0x000000,emissive:c},{emis:`totalEmissiveRadiance*=uGlow*${k.toFixed(1)};totalEmissiveRadiance+=vec3(.010,.014,.022);`});
const winM=glowM(new THREE.Color(1,.47,.12),6.5),lampM=glowM(new THREE.Color(1,.50,.14),13);
const add=(p,g,m,x,y,z,rx=0,ry=0,rz=0,sh=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=sh;o.receiveShadow=true;p.add(o);return o};
{const W=7.2,D=5.4,r=.17,n=9;const cyl=(l)=>new THREE.CylinderGeometry(r,r,l,10).rotateZ(Math.PI/2);const a=cyl(W+.7),b=cyl(D+.7).rotateY(Math.PI/2);
 for(let i=0;i<n;i++){const y=.12+i*r*1.86;add(cabin,a,logM,0,y,D/2);add(cabin,a,logM,0,y,-D/2);add(cabin,b,logM,W/2,y+r*.9,0);add(cabin,b,logM,-W/2,y+r*.9,0)}
 add(cabin,new THREE.BoxGeometry(W+.5,.9,D+.5),stoneM,0,-.42,0);const top=.12+n*r*1.86,rh=2.5;
 const sh=new THREE.Shape([new THREE.Vector2(-D/2-.05,0),new THREE.Vector2(D/2+.05,0),new THREE.Vector2(0,rh)]);const gb=new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:false});add(cabin,gb,plankM,W/2-.02,top-.1,0,0,Math.PI/2,0);add(cabin,gb,plankM,-W/2-.14,top-.1,0,0,Math.PI/2,0);
 const sl=Math.atan2(rh,D/2),L=Math.hypot(rh,D/2)+.75;for(const s of[1,-1])for(let k=0;k<9;k++){const t=(k+.5)/9;add(cabin,new THREE.BoxGeometry(W+1.3,.07,L/9+.12),roofM,0,top+rh+.12-Math.sin(sl)*L*t,s*Math.cos(sl)*L*t,s*(sl-.07))}
 add(cabin,new THREE.BoxGeometry(.9,3.0,.9),stoneM,-1.9,top+1.9,-1.0);add(cabin,new THREE.BoxGeometry(1.1,.16,1.1),stoneM,-1.9,top+3.45,-1.0);
 const win=(p,x,y,z,ry,w,h)=>{const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=ry;p.add(q);add(q,new THREE.BoxGeometry(w,h,.06),winM,0,0,0,0,0,0,false);const f=.09;for(const e of[-1,1]){add(q,new THREE.BoxGeometry(w+f*2,f,.16),plankM,0,e*(h/2+f/2),0);add(q,new THREE.BoxGeometry(f,h,.16),plankM,e*(w/2+f/2),0,0)}add(q,new THREE.BoxGeometry(.05,h,.11),plankM,0,0,0);add(q,new THREE.BoxGeometry(w,.05,.11),plankM,0,0,0)};
 win(cabin,-1.95,1.62,D/2+.19,0,1.35,1.05);win(cabin,2.15,1.62,D/2+.19,0,1.35,1.05);win(cabin,W/2+.19,1.62,.2,Math.PI/2,1.5,1.05);win(cabin,W/2+.16,top+.75,0,Math.PI/2,.8,.75);
 add(cabin,new THREE.BoxGeometry(1.05,2.1,.10),plankM,.1,1.08,D/2+.2);add(cabin,new THREE.SphereGeometry(.045,8,8),stoneM,.48,1.05,D/2+.28);
 add(cabin,new THREE.BoxGeometry(W,.12,1.7),plankM,0,-.02,D/2+1.0);for(const x of[-3.3,-1.1,1.3,3.3])add(cabin,new THREE.CylinderGeometry(.08,.09,2.7,8),logM,x,1.3,D/2+1.75);
 const pr=add(cabin,new THREE.BoxGeometry(W+1.2,.08,2.3),roofM,0,top+.02,D/2+1.0,.24);
 // porch lamp
 add(cabin,new THREE.SphereGeometry(.11,10,8),lampM,.95,2.2,D/2+.36,0,0,0,false)}
const dock=new THREE.Group();dock.position.set(-7.2,.62,-4.8);dock.rotation.y=.20;scene.add(dock);
for(let i=0;i<34;i++)add(dock,new THREE.BoxGeometry(.33,.07,1.75+rr(-.06,.06)),plankM,i*.37,rr(-.01,.01),rr(-.04,.04),0,rr(-.015,.015));
for(const z of[-.72,.72]){add(dock,new THREE.BoxGeometry(12.6,.14,.12),plankM,6.1,-.10,z);for(let i=0;i<6;i++){const p=add(dock,new THREE.CylinderGeometry(.09,.10,5.4,8),logM,.6+i*2.35,-2.2,z*1.12)}}
const lampPos=[[2.95,1],[7.65,-1],[12.35,1]];for(const[x,s]of lampPos){const z=s*.81;add(dock,new THREE.CylinderGeometry(.05,.065,2.0,8),logM,x,1.0,z);add(dock,new THREE.BoxGeometry(.26,.05,.26),roofM,x,2.36,z);add(dock,new THREE.BoxGeometry(.17,.27,.17),lampM,x,2.18,z,0,0,0,false);add(dock,new THREE.BoxGeometry(.24,.04,.24),roofM,x,2.02,z)}
const pl1=new THREE.PointLight(new THREE.Color(1,.5,.17),0,17,1.8);pl1.position.set(CAB.x+1.6,3.1,CAB.z+5.6);const pl2=new THREE.PointLight(new THREE.Color(1,.5,.17),0,13,1.8);pl2.position.set(.2,2.9,-6);scene.add(pl1,pl2);
// ---------- story prop: glowing map pin ----------
const pin=new THREE.Group();{const pts=[];for(let i=0;i<=26;i++){const a=i/26*Math.PI*.80;pts.push(new THREE.Vector2(Math.sin(a)*1.25,3.3+Math.cos(a)*1.25))}pts.push(new THREE.Vector2(0,0));const pm=mat({color:0xe7fd2e,emissive:0xe7fd2e,side:THREE.DoubleSide},{emis:'totalEmissiveRadiance*=1.05;'});const b=new THREE.Mesh(new THREE.LatheGeometry(pts,40),pm);b.castShadow=false;pin.add(b);const h=new THREE.Mesh(new THREE.CylinderGeometry(.52,.52,2.56,32).rotateX(Math.PI/2),mat({color:0x04141b}));h.position.y=3.3;pin.add(h);pin.visible=false;scene.add(pin)}
// ---------- lake ----------
const hide=[...small,...mists];
const wg=new THREE.PlaneGeometry(130,140,130,140);{const p=wg.attributes.position,d=new Float32Array(p.count);for(let i=0;i<p.count;i++)d[i]=-H(p.getX(i),-17-p.getY(i));wg.setAttribute('dep',new THREE.BufferAttribute(d,1))}
const lake=new Reflector(wg,{textureWidth:512,textureHeight:512,clipBias:.002,multisample:0,shader:{name:'Lake',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`uniform mat4 textureMatrix;attribute float dep;varying vec4 q;varying vec3 w;varying float D;void main(){q=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;D=dep;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
fragmentShader:`uniform sampler2D tDiffuse;varying vec4 q;varying vec3 w;varying float D;${COMMON}
void main(){vec3 V=cameraPosition-w;float d=length(V);V/=d;float fd=distance(w.xz,vec2(${FALL}.,-64.)),near=exp(-fd*.055);
 vec2 a=texture2D(uNrm,w.xz*vec2(.085,.13)+vec2(uT*.011,uT*.016)).xy-.502,b=texture2D(uNrm,w.xz*vec2(.23,.31)+vec2(-uT*.021,uT*.013)).xy-.502,c=texture2D(uNrm,w.xz*.75+vec2(uT*.03,-uT*.034)).xy-.502;
 vec2 rad=normalize(w.xz-vec2(${FALL}.,-64.)+.001);float ring=sin(fd*2.1-uT*3.2)*near;
 vec2 n=(a*.55+b*.38+c*.25*smoothstep(60.,8.,d))*(.34+near*1.5)+rad*ring*.10;float pat=smoothstep(.40,.66,texture2D(uN,w.xz*.014+uT*.001).g);n*=mix(.45,1.25,pat);
 vec3 N=normalize(vec3(n.x*.55,1.,n.y*.55));float fr=.025+.975*pow(1.-max(dot(N,V),0.),5.);fr=clamp(fr*1.08,0.,.97);
 vec2 uv=q.xy/q.w+n*vec2(.075,.13)*clamp(14./d+.32,.3,1.2);vec3 rf=texture2D(tDiffuse,clamp(uv,.002,.998)).rgb;
 vec3 deep=mix(vec3(.030,.052,.045),vec3(.004,.017,.024),smoothstep(0.,2.2,D));vec3 col=mix(deep,rf,fr);
 float sp=pow(max(dot(reflect(-V,normalize(vec3(n.x*1.5,1.,n.y*1.5))),uSun),0.),220.);col+=vec3(2.2,1.2,.55)*sp*.8;
 float foam=smoothstep(9.,1.,fd)*smoothstep(.42,.70,texture2D(uN,w.xz*.12+uT*.02).a);col=mix(col,vec3(.72,.74,.78),foam*.7);
 float shore=smoothstep(.16,.02,D)*smoothstep(.45,.7,texture2D(uN,w.xz*.3+uT*.01).g);col=mix(col,vec3(.45,.46,.48),shore*.35);
 float al=mix(smoothstep(-.02,1.5,D)*.92+.05,1.,fr);gl_FragColor=vec4(air(col,w),al);}`}});
lake.rotation.x=-Math.PI/2;lake.position.set(0,0,-17);lake.material.transparent=true;Object.assign(lake.material.uniforms,U);const rt=lake.getRenderTarget();rt.texture.type=THREE.HalfFloatType;scene.add(lake);
{const f=lake.onBeforeRender;lake.onBeforeRender=(...a)=>{hide.forEach(o=>o.visible=false);f.apply(lake,a);hide.forEach(o=>o.visible=true)}}
// ---------- finish: small bloom, ACES, sRGB ----------
const HF={type:THREE.HalfFloatType,depthBuffer:false};const main=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}),b1=new THREE.WebGLRenderTarget(4,4,HF),b2=new THREE.WebGLRenderTarget(4,4,HF);
const fsq=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fsS=new THREE.Scene(),fsC=new THREE.Camera();fsq.frustumCulled=false;fsS.add(fsq);
const pass=(u,f)=>new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f});
const pBr=pass({t:{value:null},p:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 p;void main(){vec3 s=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec3 c=texture2D(t,u+vec2(i,j)*p*1.5).rgb;float hot=smoothstep(2.2,4.2,c.r)*smoothstep(1.7,3.,c.r/max(c.b,.001));s+=min(c,vec3(14.))*hot;}gl_FragColor=vec4(s/9.,1.);}`);
const pBl=pass({t:{value:null},p:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 p;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-8;i<=8;i++){float g=exp(-float(i*i)/22.);s+=texture2D(t,u+float(i)*p).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`);
const pFi=pass({t:{value:null},b:{value:null},ex:{value:1.0},tm:{value:0}},`uniform sampler2D t,b;uniform float ex,tm;
vec3 aces(vec3 c){mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(B*c,0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2))+tm)*43758.5);}
void main(){vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*.55;c*=ex;float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.14);c=mix(c*vec3(.93,.98,1.09),c*vec3(1.05,1.,.93),smoothstep(.05,.7,l));vec2 q=u-.5;c*=1.-dot(q,q)*.62;c=aces(c*1.12);c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy)-.5)*.012;gl_FragColor=vec4(c,1.);}`);
const blit=(m,t)=>{fsq.material=m;R.setRenderTarget(t);R.render(fsS,fsC)};
function resize(w,h,pr=1){R.setPixelRatio(pr);R.setSize(w,h,!FILM);const W=Math.round(w*pr),Hh=Math.round(h*pr);main.setSize(W,Hh);b1.setSize(W>>2,Hh>>2);b2.setSize(W>>2,Hh>>2);rt.setSize(Math.round(W*.6),Math.round(Hh*.6));cam.aspect=w/h;cam.fov=w<h?58:44;cam.updateProjectionMatrix()}
function glow(g){U.uGlow.value=g;pl1.intensity=24*g;pl2.intensity=20*g}glow(1);
function draw(t){U.uT.value=t;R.setRenderTarget(main);R.render(scene,cam);pBr.uniforms.t.value=main.texture;pBr.uniforms.p.value.set(1/main.width,1/main.height);blit(pBr,b1);pBl.uniforms.t.value=b1.texture;pBl.uniforms.p.value.set(1/b1.width,0);blit(pBl,b2);pBl.uniforms.t.value=b2.texture;pBl.uniforms.p.value.set(0,1/b1.height);blit(pBl,b1);pFi.uniforms.t.value=main.texture;pFi.uniforms.b.value=b1.texture;pFi.uniforms.tm.value=t%7;blit(pFi,null)}
const CX=.6,CZ=48,CY=H(CX,CZ)+1.75;window.V={pFi,cam,draw,glow,pin,H,resize,CAB,CY,THREE,R,near,far,lakeD,steep};
sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
if(!FILM){const fit=()=>resize(innerWidth,innerHeight,Math.min(devicePixelRatio,1.5));fit();addEventListener('resize',fit);cam.position.set(CX,CY,CZ);const oc=new OrbitControls(cam,R.domElement);oc.target.set(0,CY+1.9,CZ-14);oc.enablePan=false;oc.enableDamping=true;oc.minDistance=11;oc.maxDistance=16;oc.minPolarAngle=1.50;oc.maxPolarAngle=1.72;oc.minAzimuthAngle=-.32;oc.maxAzimuthAngle=.32;let last=-9e9;oc.addEventListener('start',()=>last=9e15);oc.addEventListener('end',()=>last=performance.now());
 const s=new THREE.Spherical(),o=new THREE.Vector3();const loop=n=>{const t=n/1000;oc.update();if(n-last>2500){o.copy(cam.position).sub(oc.target);s.setFromVector3(o);s.theta+=(Math.sin(t*.09)*.16-s.theta)*.006;s.phi+=(1.655+Math.sin(t*.07)*.02-s.phi)*.006;o.setFromSpherical(s);cam.position.copy(oc.target).add(o)}cam.position.y=Math.max(cam.position.y,H(cam.position.x,cam.position.z)+.7);cam.lookAt(oc.target);draw(t);requestAnimationFrame(loop)};document.getElementById('l').remove();requestAnimationFrame(loop)}
if(FILM)document.getElementById('l').remove();window.READY=true;
