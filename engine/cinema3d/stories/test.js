import {THREE,V3,scene,cam,U,draw,resize,focus,add,box,mat,pFi,R} from './core.js';
import {person} from './person.js';
U.gA.value=0;U.gL.value=0;U.fogD.value=.0;U.rimC.value.set(.5,.6,.8);scene.background=new THREE.Color(.05,.09,.12);
scene.add(new THREE.HemisphereLight(0xbfd4ff,0x554433,1.3));const k=new THREE.DirectionalLight(0xffe2c0,3.2);k.position.set(-3,4,5);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-2,right:2,top:3,bottom:-1});k.shadow.bias=-.0005;k.shadow.normalBias=.012;scene.add(k);const r=new THREE.DirectionalLight(0x88aaff,3);r.position.set(3,3,-4);scene.add(r);
add(box(20,.1,20),mat({color:0x33424a,roughness:.9}),0,-.05,0);
const A=person(),B=person({skinC:0xb9805a,top:0xe9e9e4,logo:false,leg:0x15181c,hair:'short',male:true,shirt:true,apron:0x3a4a44});scene.add(A,B);B.visible=false;
window.V={cam,draw,resize,focus,A,B,R};window.READY=true;
