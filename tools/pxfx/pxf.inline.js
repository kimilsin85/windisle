/* ================= 픽셀 이펙트 (pxfx.js = pixelfx MIT, tools/pxfx) ================= */
// 준비가 끝나기 전이거나 실패하면 PXF.on=false → 기존 이펙트가 그대로 나온다. ?nopx 로 끌 수 있음
const PXF=(()=>{const TX=.055,P={on:false,n:0},CAP=96,B=[],LV=[],DEC=[],BIT=[],X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3();let clips=null;const NB=600;
 const q=()=>GFX.q||1,cx=()=>X.set(1,0,0).applyQuaternion(cam.quaternion);
 // 그림판 한 장당 한 번에 그리기(인스턴싱)
 function batch(pg,gain){const t=new THREE.DataTexture(pg.data,pg.w,pg.h,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,0,1,0,0,1,1,0,0,1,0]),3));g.setIndex([0,1,2,0,2,3]);const a={};for(const[k,n]of[['iP',3],['iU',4],['iQ',4],['iX',3],['iY',3],['iA',1]]){a[k]=new THREE.InstancedBufferAttribute(new Float32Array(CAP*n),n);a[k].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a[k])}g.instanceCount=0;
  const m=new THREE.ShaderMaterial({uniforms:{tC:{value:t},uS:{value:new THREE.Vector2(pg.w,pg.h)},uG:{value:gain}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
   vertexShader:`attribute vec3 iP,iX,iY;attribute vec4 iU,iQ;attribute float iA;uniform vec2 uS;varying vec2 vU;varying float vA;void main(){vec2 c=position.xy;vU=(iU.xy+vec2(c.x,1.-c.y)*iU.zw)/uS;vA=iA;vec3 w=iP+iX*(iQ.x+c.x*iQ.z)+iY*(iQ.y+c.y*iQ.w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:`uniform sampler2D tC;uniform float uG;varying vec2 vU;varying float vA;void main(){vec4 c=texture2D(tC,vU);gl_FragColor=vec4(c.rgb*uG,c.a)*vA;}`});m.userData=NOOUT;
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;o.userData.dcm=1;o.visible=false;scene.add(o);R.initTexture(t);return{o,g,a,n:0}}
 // 재생: o={up 세워서 카메라 보기, dir 진행 방향, follow, delay, life, fade, k 크기, flip, y0 가로 늘림}
 function play(id,p,o={}){const c=clips[id];if(!c)return null;if(LV.length>=80)LV.shift();const e={c,id,p:p.clone?p.clone():p,t:-(o.delay||0),k:o.k||1,...o,p0:p};LV.push(e);return e}
 function frameOf(e){const c=e.c,i=e.fr??Math.floor(e.t*c.fps);return c.loop?c.fr[i%c.fr.length]:c.fr[i]}
 // 바닥 도트 무늬: 미리 만들어 둔 판 24장을 돌려 쓴다
 const DF=`uniform float uK,uN,uM;uniform vec3 uC,uC2;varying vec2 vUv;
 float b4(vec2 p){vec2 q=mod(p,4.);float a=mod(q.x,2.)*2.+mod(q.y,2.)*3.-4.*mod(q.x,2.)*mod(q.y,2.);vec2 f=floor(q/2.);return (a*4.+f.x*2.+f.y*3.-4.*f.x*f.y+.5)/16.;}
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 c=floor(vUv*uN);vec2 p=(c+.5)/uN*2.-1.;float r=length(p),d=b4(c),a=0.;vec3 col=uC;if(r>1.02)discard;
  if(uM<.5){float e=1.-pow(1.-uK,2.6),w=.16*(1.-uK)+.015,q=(e-r)/w;a=step(0.,q)*step(q,1.)*step(d,(1.-uK)*1.5*(1.15-q));col=mix(uC,uC2,step(.45,q));}
  else if(uM<1.5){float v=n(p*5.+7.)*.6+n(p*13.)*.4,e=1.-r+(v-.5)*.5;a=step(d,e*2.2)*step(r,1.)*step(d,(1.-uK)*4.);float cr=step(abs(n(p*6.+2.)-.5),.045)*step(r,.75),hot=1.-smoothstep(.05,.55,uK);col=mix(vec3(.018,.012,.01),mix(uC2,uC,step(.5,hot))*(.4+1.8*hot),cr*step(.05,hot));}
  else{float g=min(1.,uK*5.),v=n(p*6.)*.6+n(p*17.)*.4,e=g*1.08-r+(v-.5)*.3,fd=1.-smoothstep(.65,1.,uK);a=step(0.,e)*step(d,(.55+.4*v)*fd)*step(r,1.);col=mix(mix(uC2,uC,step(.55,v)),vec3(1.),max(step(e,.05),step(abs(n(p*9.)-.5),.05)));}
  if(a<.5)discard;gl_FragColor=vec4(col,.92);}`;
 const DV='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';let di=0;
 function decal(p,rad,mode,c,c2,life,dl=0){const d=DEC[di=(di+1)%DEC.length],u=d.m.material.uniforms;d.t=-dl;d.life=life;d.m.position.set(p.x,terrainH(p.x,p.z)+[.1,.05,.07][mode],p.z);d.m.scale.set(rad,1,rad);d.m.renderOrder=mode+1;u.uM.value=mode;u.uN.value=Math.round(2*rad/TX/1.3);u.uC.value.set(c);if(!mode)u.uC.value.multiplyScalar(1.5);u.uC2.value.set(c2);u.uK.value=0}
 // 날아다니는 네모 도트
 let BP,BC,BS,BG,BO,bn=0;const cols=(a,n,k)=>a.map((c,i)=>new THREE.Color(c).multiplyScalar(i<n?k:1));
 const RF=cols(['#fff3a6','#ffe26b','#ffc23d','#ff8a2a','#f2561d','#c9281f','#5a2018'],4,1.5),RI=cols(['#ffffff','#dcfbff','#a6ecff','#62c8f4','#3a8bd8'],3,1.35),RV=cols(['#ffffff','#e4f6ff','#9ed8ff','#58a6ff','#5a62f0'],3,1.6),RD=cols(['#8a6a45','#6b4a2a','#4a3220'],0,1);
 const bit=(p,v,o)=>{if(BIT.length<NB)BIT.push({x:p.x,y:p.y,z:p.z,v,t:0,life:.6,g:12,n:1,R:RF,gy:null,...o})};
 const burst=(p,n,Rm,sp,up,o={})=>{n=Math.round(n*q());const gy=ground(p)+.04;for(let i=0;i<n;i++){const a=Math.random()*TAU,s=sp*(.35+.65*Math.random());bit(p,V(Math.cos(a)*s,up*(.3+.9*Math.random()),Math.sin(a)*s),{R:Rm,life:.45+.55*Math.random(),n:Math.random()<.35?2:1,gy,...o})}};
 const ground=p=>Math.max(terrainH(p.x,p.z),waveH(p.x,p.z));let lit=0;
 const flash=(p,c,i,d)=>{MFL.color.set(c);lit=1;MFL.position.set(p.x,p.y+.6,p.z);MFL.intensity=i;MFL.distance=d};
 function limit(id,n){let k=0;for(let i=LV.length-1;i>=0;i--){const e=LV[i];if(e.id===id&&++k>=n&&e.life>e.t+.25)e.life=e.t+.25}}
 function blast(p,big,k){const gy=ground(p),land=terrainH(p.x,p.z)>waveH(p.x,p.z)&&p.y<gy+3,b=V(p.x,p.y<gy+3?gy+.02:p.y-1,p.z);limit(big?'big':'small',big?3:7);let on=0;for(const e of LV)if(e.near)on++;play(big?'big':'small',b,{up:1,k,life:big?2.6:1.55,fade:.5,near:1,al:1/(1+.14*on)});return{gy,land}}
 Object.assign(P,{
  fire(p,sz){const big=sz>1.5,{land}=blast(p,big,big?sz/2.4:clamp(sz,.75,1.3));if(land){decal(p,3.6*sz,0,'#ffd070','#f2561d',.42);decal(p,1.7*Math.min(sz,1.8),1,'#ff9a3a','#b02a12',4.5)}burst(p,(big?60:26)*Math.min(sz,1.2),RF,6.5*Math.min(sz,1.6),8);flash(p,'#ff9a4a',60+60*sz,10+8*sz)},
  explode(p,Rr){const k=Rr/5.5,big=Rr>=3.8,{land}=blast(p,big,big?k:Math.max(.8,k*1.7));if(land){decal(p,Rr*1.05,0,'#fff0b0','#f2701f',.55);if(big&&fxHi())decal(p,Rr*.75,0,'#ffc23d','#c9281f',.6,.1);decal(p,2.9*k,1,'#ff9a3a','#b02a12',6)}burst(p,70*Math.min(1.3,k),RF,10,13,{g:15});burst(p,18*Math.min(1.3,k),RD,7,12,{g:18,n:3,life:1.3,b:1})},
  ice(p,sz){burst(p,16*sz,RI,4.5*Math.max(.8,sz),5,{g:14});if(sz>.8)burst(p,9*sz,RI,3,6,{g:14,n:2,life:.9,b:1});play('star'+(Math.random()*3|0),p,{k:Math.min(1.4,.75+sz*.45)});if(sz>.9)decal(p,1.6*sz,0,'#ffffff','#62c8f4',.4);flash(p,'#8fdcff',26+40*sz,9)},
  nova(c){c=V(c.x,terrainH(c.x,c.z),c.z);decal(c,7.6,2,'#dcfbff','#7fd0f4',2.6);decal(c,8.2,0,'#ffffff','#62c8f4',.5);burst(V(c.x,c.y+.6,c.z),60,RI,13,5,{g:10});flash(c,'#8fdcff',150,22);cx();const rx=X.x,rz=X.z,lo=fxHi()?1:.6;[[2.6,7,.75],[4.7,11,1.05],[6.7,15,.85]].forEach(([r,n,k],j)=>{n=Math.round(n*lo);for(let i=0;i<n;i++){const a=(i+j*.37+rv(.18))/n*TAU,x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;play('spike'+(Math.random()*3|0),V(x,terrainH(x,z)-.03,z),{up:1,flip:(x-c.x)*rx+(z-c.z)*rz<0,delay:.03+j*.07+Math.random()*.03,k:k*(.9+.3*Math.random())})}})},
  zap(a,b){const A=V(a.x,ground(a)+1.5,a.z),b2=V(b.x,ground(b)+1.5,b.z),d=b2.clone().sub(A),l=d.length()/TX;d.normalize();const n=l<52?36:l<98?72:128,v=()=>'bolt'+n+'_'+(Math.random()*3|0),st=l/n;
   let on=0;for(const e of LV)if(e.sx)on++;if(on<20)[[0,0,.1],[1,.1,.2],[0,.13,.23],[2,.23,.4]].forEach(([fr,t0,t1])=>play(v(),A,{dir:d,fr,delay:t0,life:t1-t0,sx:st,k:1}));play('crack'+(Math.random()*3|0),b2);play('crack'+(Math.random()*3|0),A,{k:.7});burst(b2,20,RV,5,6,{life:.5});if(terrainH(b.x,b.z)>0){decal(b,2.2,0,'#e4f6ff','#5a62f0',.35);decal(b,1,1,'#9ed8ff','#4630c0',2)}flash(A.lerp(b2,.6),'#7fb8ff',90,14)},
  cast(p,el){burst(p,8,el==='fire'?RF:RI,2,2.5,{life:.3,g:4});if(el!=='fire')play('star'+(Math.random()*3|0),p,{k:.45})},
  proj(r){r.m.children.forEach(c=>c.visible=false);r.m.material.opacity=0;r.px=play(r.k==='fb'?'ball':'lance',r.m.position,{dir:r.v.clone().normalize(),k:r.k==='fb'?1:.8,p:r.m.position})},
  trail(r,dt){const p=r.m.position,fb=r.k==='fb',d=r.px?r.px.dir:Z.set(0,0,0);if(Math.random()<dt*(fb?70:30)*q())bit({x:p.x-d.x+rv(.25),y:p.y-d.y+rv(.25),z:p.z-d.z+rv(.25)},V(d.x*5+rv(1.5),d.y*5+rv(1.5),d.z*5+rv(1.5)),{R:fb?RF:RI,life:.3+.35*Math.random(),g:5});if(MFL.intensity<25)flash(p,fb?'#ff8a3a':'#6fd0ff',fb?20:12,12)},
  stop(r){if(r.px)r.px.life=0},
  flames(f,dt){const n=f.R*14*q()*dt;for(let i=Math.floor(n+Math.random());i>0;i--){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*f.R;bit({x:f.x+Math.cos(a)*r,y:f.y+.05,z:f.z+Math.sin(a)*r},V(rv(.4),1.6+Math.random()*2.4,rv(.4)),{life:.35+.4*Math.random(),g:-1,n:1+(Math.random()*4|0)})}},
  update(dt){if(!P.on)return;if(lit&&MFL.intensity<.5){MFL.color.set(0xffc870);lit=0}for(const b of B)b.n=0;const C=cam.position;cx();const rx=X.clone();Y.set(0,1,0).applyQuaternion(cam.quaternion);const uy=Y.clone(),bx=V(0,0,0),by=V(0,0,0);
   for(let i=LV.length-1;i>=0;i--){const e=LV[i];e.t+=dt;if(e.t<0)continue;if(e.life!==undefined&&e.t>=e.life||!e.c.loop&&e.fr===undefined&&e.t*e.c.fps>=e.c.fr.length){LV.splice(i,1);continue}}
   if(LV.length>1){for(const e of LV)e.d=C.distanceToSquared(e.p);LV.sort((a,b)=>b.d-a.d)}
   for(const e of LV){if(e.t<0)continue;const f=frameOf(e);if(!f)continue;const b=B[f[0]];if(!b||b.n>=CAP)continue;const p=e.p;let al=e.al||1;if(e.fade&&e.life-e.t<e.fade)al*=Math.max(0,(e.life-e.t)/e.fade);if(e.near){const d=C.distanceTo(p);al*=clamp((d-2.5)/4,.12,1)}
    if(e.dir){Z.copy(C).sub(p).normalize();const dt0=e.dir.dot(Z);bx.copy(e.dir).addScaledVector(Z,-dt0);if(bx.lengthSq()>.36||e.sx)bx.copy(e.dir);else if(bx.lengthSq()<1e-4)bx.copy(rx);else bx.normalize().multiplyScalar(.6);by.crossVectors(Z,bx).normalize()}
    else if(e.up){const dx=C.x-p.x,dz=C.z-p.z,l=Math.hypot(dx,dz)||1;bx.set(dz/l,0,-dx/l);by.set(0,1,0)}else{bx.copy(rx);by.copy(uy)}
    const s=TX*e.k,sx=s*(e.sx||1)*(e.flip?-1:1),n=b.n++,a=b.a;a.iP.setXYZ(n,p.x,p.y,p.z);a.iU.setXYZW(n,f[1],f[2],f[3],f[4]);a.iQ.setXYZW(n,f[5]*sx,-(f[6]+f[4])*s,f[3]*sx,f[4]*s);a.iX.setXYZ(n,bx.x,bx.y,bx.z);a.iY.setXYZ(n,by.x,by.y,by.z);a.iA.setX(n,al)}
   for(const b of B){b.o.visible=b.n>0;b.g.instanceCount=b.n;if(b.n)for(const k in b.a){const t=b.a[k];t.clearUpdateRanges();t.addUpdateRange(0,b.n*t.itemSize);t.needsUpdate=true}}
   for(const d of DEC){if(d.t>=d.life){d.m.visible=false;continue}d.t+=dt;d.m.visible=d.t>=0&&d.t<d.life;d.m.material.uniforms.uK.value=Math.max(0,d.t/d.life)}
   for(let i=BIT.length-1;i>=0;i--){const b=BIT[i];b.t+=dt;if(b.t>=b.life){BIT[i]=BIT[BIT.length-1];BIT.pop();continue}b.v.y-=b.g*dt;b.x+=b.v.x*dt;b.y+=b.v.y*dt;b.z+=b.v.z*dt;if(b.gy!==null&&b.y<b.gy){b.y=b.gy;if(b.b){b.v.multiplyScalar(.45);b.v.y=Math.abs(b.v.y)}else b.v.set(0,0,0)}}
   const n=BIT.length;for(let i=0;i<n;i++){const b=BIT[i],k=b.t/b.life,c=b.R[Math.min(b.R.length-1,k*b.R.length|0)];BP.setXYZ(i,b.x,b.y,b.z);BC.setXYZ(i,c.r,c.g,c.b);BS.setX(i,TX*Math.max(1,Math.ceil(b.n*(1-k*.7))))}
   BO.visible=n>0;BG.setDrawRange(0,n);if(n){for(const a of[BP,BC,BS]){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}BO.material.uniforms.uH.value=R.domElement.height}
   P.n=LV.length;P.bits=n},
  ready(r){clips=r.clips;for(const p of r.pages)B.push(batch(p,r.gain));
   const g=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);for(let i=0;i<24;i++){const m=new THREE.ShaderMaterial({uniforms:{uK:{value:0},uN:{value:1},uM:{value:0},uC:{value:new THREE.Color()},uC2:{value:new THREE.Color()}},vertexShader:DV,fragmentShader:DF,transparent:true,depthWrite:false});m.userData=NOOUT;const o=new THREE.Mesh(g,m);o.visible=false;o.frustumCulled=false;o.userData.dcm=1;scene.add(o);DEC.push({m:o,t:1,life:0})}
   BG=new THREE.BufferGeometry();BP=new THREE.BufferAttribute(new Float32Array(NB*3),3);BC=new THREE.BufferAttribute(new Float32Array(NB*3),3);BS=new THREE.BufferAttribute(new Float32Array(NB),1);BG.setAttribute('position',BP);BG.setAttribute('bc',BC);BG.setAttribute('sz',BS);for(const a of[BP,BC,BS])a.setUsage(THREE.DynamicDrawUsage);
   const m=new THREE.ShaderMaterial({uniforms:{uH:{value:800}},vertexShader:'attribute vec3 bc;attribute float sz;uniform float uH;varying vec3 vC;void main(){vC=bc;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=sz*uH*projectionMatrix[1][1]*.5/-m.z;}',fragmentShader:'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}'});m.userData=NOOUT;BO=new THREE.Points(BG,m);BO.frustumCulled=false;BO.visible=false;BO.renderOrder=6;BO.userData.dcm=1;scene.add(BO);P.on=true},
  // 굽기: 워커 → 안 되면 한 프레임에 한 장씩
  load(){if(/[?&]nopx/.test(location.search))return;const slow=()=>{const s=document.createElement('script');s.src='./pxfx.js';s.onerror=()=>console.warn('pxfx off');s.onload=()=>{const g=window.PXBAKE(),go=()=>{const t=performance.now();let r;do r=g.next();while(!r.done&&performance.now()-t<4);r.done?P.ready(r.value):setTimeout(go,30)};go()};document.head.appendChild(s)};
   try{const w=new Worker('./pxfx.js');w.onmessage=e=>{w.terminate();try{P.ready(e.data)}catch(x){console.warn('pxfx off',x)}};w.onerror=()=>{w.terminate();slow()}}catch(e){slow()}},
  dbg:()=>({LV,BIT,B})});return P})();
