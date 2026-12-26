from shot import shots
D="V.draw(1);V.R.getContext().finish();}"
C=lambda p,l,f:f"V.cam.fov={f};V.cam.position.set({p});V.cam.lookAt({l});"
shots('test',["()=>{V.focus(3.4,0);"+C('0,1.2,3.6','0,.9,0',34)+D,
"()=>{"+C('.15,1.5,1.1','0,1.47,0',28)+D,
"()=>{V.A.pose({head:[0,.5,0],smile:.9,open:.5,brow:.6,look:[-.4,0]});"+C('0,1.5,1.1','0,1.47,0',28)+D,
"()=>{V.A.pose({...V.A.walk(.9),head:[.1,0,0],smile:-.6,open:0,brow:.2,browIn:1,lid:.25});"+C('2.4,1.2,2.6','0,.9,0',34)+D,
"()=>{V.A.pose({hL:[-.2,1.35,.3],hR:[.25,1.2,.35],cR:.9,cL:0,fL:[-.1,0,0],fR:[.1,0,0],tL:0,tR:0});"+C('-1.2,1.4,1.6','0,1.2,0',34)+D,
"()=>{V.A.visible=false;V.B.visible=true;"+C('.6,1.3,3','0,.95,0',36)+D,
"()=>{"+C('.2,1.5,1.1','0,1.47,0',28)+D,"()=>{V.B.visible=false;V.A.visible=true;"+C('-1,1.6,-1.4','0,1.3,0',36)+D],'/tmp/t1.png')
