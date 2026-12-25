/* ================= 총 모양 (무기별 모델, tools/guns) ================= */
// 한 자루 = 합친 그물 1개(+빛나는 부분 1개, 기관총은 도는 총열 1개). +z가 총구, 원점이 손잡이. 총구 위치는 이름이 'gtip'인 빈 물체
const GUNM=(()=>{const MT=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GRAD}),GL=new THREE.MeshBasicMaterial({vertexColors:true});GL.userData=NOOUT;
 const S={st:0x59606e,dk:0x2a2c34,lt:0x9aa3b2,wd:0x8a5230,w2:0x5e3520,br:0xd9a441,ol:0x5d7044,rd:0xc8322a,bk:0x1b1c22,cr:0xf0e6d0},AC=[S.br,0x5fd06a,0x4fa0ff,0xffb52e],cache={};
 function kit(){const L={m:[],g:[],s:[]};let to='m';const push=(g,c)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,k=new THREE.Color(c),a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=k.r;a[i*3+1]=k.g;a[i*3+2]=k.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));L[to].push(g)};
  const put=(g,c,x,y,z,rx=0,ry=0,rz=0)=>{g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(1,1,1)));push(g,c)};
  return{L,on:k=>to=k,box:(w,h,d,c,x,y,z,rx,ry,rz)=>put(new THREE.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz),
   // 앞(+z)을 보는 원통: r0 앞쪽 반지름, r1 뒤쪽 반지름
   cyl:(r0,r1,l,c,x,y,z,n=8)=>put(new THREE.CylinderGeometry(r0,r1,l,n).rotateX(Math.PI/2),c,x,y,z),
   tube:(r,ri,l,c,x,y,z,n=10)=>{const p=[new THREE.Vector2(ri,-l/2),new THREE.Vector2(r,-l/2),new THREE.Vector2(r,l/2),new THREE.Vector2(ri,l/2),new THREE.Vector2(ri,-l/2)];put(new THREE.LatheGeometry(p,n).rotateX(Math.PI/2),c,x,y,z)},
   side:(r,l,c,x,y,z,n=12)=>put(new THREE.CylinderGeometry(r,r,l,n).rotateZ(Math.PI/2),c,x,y,z),
   ring:(R,r,c,x,y,z,n=12)=>put(new THREE.TorusGeometry(R,r,5,n),c,x,y,z),cone:(r,l,c,x,y,z,n=4,rx=Math.PI/2,ry=0,rz=0)=>put(new THREE.ConeGeometry(r,l,n),c,x,y,z,rx,ry,rz),
   gem:(r,sz,c,x,y,z)=>put(new THREE.OctahedronGeometry(r,0).scale(1,1,sz),c,x,y,z),ball:(r,c,x,y,z)=>put(new THREE.IcosahedronGeometry(r,1),c,x,y,z)}}
 const merge=l=>{let n=0;for(const g of l)n+=g.attributes.position.count;const o=new THREE.BufferGeometry();for(const k of['position','normal','color']){const a=new Float32Array(n*3);let i=0;for(const g of l){a.set(g.attributes[k].array,i);i+=g.attributes[k].count*3}o.setAttribute(k,new THREE.BufferAttribute(a,3))}return o};
 const grip=(K,c,z=-.03,h=.17)=>{K.box(.062,h*.6,.085,c,0,-.045,z,.32);K.box(.068,h*.5,.095,c,0,-.045-h*.42,z-.035,.5)},guard=(K,c,z=.07)=>{K.box(.018,.014,.11,c,0,-.105,z);K.box(.018,.06,.014,c,0,-.078,z+.05);K.box(.014,.05,.014,S.dk,0,-.065,z,.3)};
 const scope=(K,A,y,z,k=1)=>{K.cyl(.034*k,.034*k,.2*k,S.dk,0,y+.045*k,z);K.cyl(.045*k,.034*k,.05*k,A,0,y+.045*k,z+.115*k);K.box(.02,.04,.03,S.dk,0,y+.01,z-.05);K.box(.02,.04,.03,S.dk,0,y+.01,z+.05);K.on('g');K.cyl(.036*k,.036*k,.012,0x7fe0ff,0,y+.045*k,z+.142*k);K.on('m')};
 const B={
  // 권총: 나무 손잡이 리볼버
  pistol(K,A,m){K.box(.075,.11,.2,S.st,0,.03,.05);K.cyl(.078,.078,.13,S.lt,0,.035,.09,6);for(let i=0;i<6;i++){const a=i/6*TAU+.52;K.cyl(.017,.017,.135,S.dk,Math.cos(a)*.052,.035+Math.sin(a)*.052,.092,6)}
   K.cyl(.036,.04,.36,S.st,0,.055,.32);K.box(.028,.03,.34,S.dk,0,.095,.31);K.cyl(.05,.05,.045,A,0,.055,.485);K.box(.016,.04,.03,A,0,.12,.47);K.box(.03,.07,.04,S.dk,0,.105,-.06,-.5);guard(K,S.br);grip(K,S.wd,-.05,.2);K.box(.074,.03,.1,A,0,-.155,-.115,.5);
   if(m.mag)K.ring(.08,.012,A,0,.035,.09);if(m.scope)scope(K,A,.1,.1,.85);return[.055,.51]},
  // 쌍권총: 금장 자동권총
  dual(K,A,m){K.box(.075,.085,.44,S.br,0,.06,.16);K.box(.08,.03,.44,S.cr,0,.025,.16);for(let i=0;i<4;i++)K.box(.082,.06,.014,S.w2,0,.065,-.03+i*.03);K.cyl(.03,.03,.1,S.dk,0,.06,.41);K.box(.02,.03,.03,S.dk,0,.115,.34);K.box(.05,.035,.12,A,0,.115,.12);guard(K,S.br);grip(K,S.rd,-.04,.2);K.box(.07,.025,.1,S.br,0,-.155,-.105,.5);K.gem(.022,1,S.cr,.04,-.06,-.045);K.gem(.022,1,S.cr,-.04,-.06,-.045);
   if(m.mag)K.box(.05,.08,.07,S.dk,0,-.2,-.125,.3);if(m.scope)scope(K,A,.12,.12,.75);return[.06,.47]},
  // 산탄총: 쌍열
  shotgun(K,A,m){for(const x of[-.04,.04]){K.cyl(.042,.042,.62,S.st,x,.05,.4,10);K.cyl(.05,.05,.04,A,x,.05,.69,10);K.cyl(.028,.028,.045,S.bk,x,.05,.692)}K.box(.03,.02,.6,S.dk,0,.09,.4);K.box(.12,.07,.28,S.wd,0,-.005,.32);K.box(.126,.02,.05,A,0,-.005,.2);K.box(.126,.02,.05,A,0,-.005,.43);
   K.box(.12,.12,.2,S.lt,0,.03,.04);K.box(.03,.05,.03,S.dk,-.03,.11,-.05,-.5);K.box(.03,.05,.03,S.dk,.03,.11,-.05,-.5);guard(K,S.dk,.05);K.box(.075,.09,.14,S.wd,0,-.01,-.12,.25);K.box(.08,.13,.2,S.wd,0,-.05,-.27,.12);K.box(.085,.15,.03,S.dk,0,-.06,-.375,.12);
   for(let i=0;i<3;i++){K.cyl(.02,.02,.07,S.rd,.075,.04,-.01+i*.045,6);K.cyl(.022,.022,.02,S.br,.075,.04,-.05+i*.045,6)}if(m.mag)for(let i=0;i<3;i++)K.cyl(.02,.02,.07,S.rd,-.075,.04,-.01+i*.045,6);if(m.scope)scope(K,A,.1,.12);return[.05,.72]},
  // 기관총: 개틀링
  mg(K,A,m){K.box(.15,.15,.26,S.ol,0,.02,.02);K.box(.16,.04,.27,S.dk,0,.1,.02);K.cyl(.1,.1,.08,S.dk,0,.02,.18,12);K.side(.125,.12,S.st,0,-.13,.06,14);K.side(.07,.13,A,0,-.13,.06,10);for(let i=0;i<5;i++)K.cyl(.018,.018,.08,S.br,.09+i*.004,-.06+i*.03,.03,6);
   K.box(.03,.09,.03,S.dk,0,.16,-.08);K.box(.03,.09,.03,S.dk,0,.16,.12);K.box(.04,.035,.26,S.wd,0,.21,.02);grip(K,S.wd,-.12,.18);K.box(.07,.09,.12,S.dk,0,0,-.16);
   K.on('s');for(let i=0;i<6;i++){const a=i/6*TAU;K.cyl(.021,.021,.48,S.lt,Math.cos(a)*.058,Math.sin(a)*.058,.46,6)}K.cyl(.022,.022,.46,S.dk,0,0,.45,6);K.tube(.09,.05,.035,A,0,0,.36,12);K.tube(.09,.05,.045,S.dk,0,0,.66,12);K.on('m');
   if(m.mag)K.side(.08,.2,S.br,0,-.13,.06,12);if(m.scope)scope(K,A,.22,.04);return[.02,.72]},
  // 로켓 런처: 붉은 탄두가 보이는 발사관
  rocket(K,A,m){K.tube(.115,.09,.86,S.ol,0,.1,.12,12);K.tube(.14,.1,.07,S.dk,0,.1,.55,12);K.tube(.125,.11,.05,A,0,.1,.3,12);K.tube(.125,.11,.05,A,0,.1,-.12,12);K.cyl(.115,.17,.16,S.dk,0,.1,-.37,12);K.cyl(.09,.13,.02,S.bk,0,.1,-.455,12);
   for(let i=0;i<4;i++)K.box(.05,.012,.06,i&1?S.bk:0xf2c230,0,.218,.0+i*.06);K.cyl(.082,.082,.12,S.cr,0,.1,.56,10);K.cyl(.0,.084,.17,S.rd,0,.1,.7,10);K.box(.04,.1,.06,S.dk,0,-.035,.26);K.box(.055,.12,.06,S.wd,0,-.12,.26);grip(K,S.wd,-.02,.2);guard(K,S.dk);
   K.box(.03,.07,.12,S.dk,-.14,.17,.1);K.on('g');K.box(.032,.045,.05,0x7fe0ff,-.142,.18,.13);K.on('m');if(m.mag){K.cyl(0,.04,.09,S.rd,.15,.08,.08,8);K.cyl(.04,.04,.2,S.cr,.15,.08,-.06,8)}if(m.scope)scope(K,A,.22,.12);return[.1,.8]},
  // 화로포: 크라켄 화로에 총열을 단 대포
  furnace(K,A,m){K.cyl(.13,.15,.05,S.dk,0,.06,-.18,10);K.cyl(.15,.15,.05,S.br,0,.06,.2,10);K.on('g');K.cyl(.115,.115,.33,0xff7a1a,0,.06,.01,10);K.cyl(.06,.1,.02,0xffe08a,0,.06,.565,10);K.on('m');for(let i=0;i<7;i++){const a=i/7*TAU+.22;K.box(.032,.032,.36,S.dk,Math.cos(a)*.132,.06+Math.sin(a)*.132,.01,0,0,a)}
   K.cyl(.1,.13,.16,0x8a4a22,0,.06,.3,10);K.tube(.15,.09,.1,S.br,0,.06,.52,10);K.cyl(.13,.09,.12,0x8a4a22,0,.06,.42,10);for(let i=0;i<6;i++){const a=i/6*TAU;K.cone(.022,.08,S.cr,Math.cos(a)*.165,.06+Math.sin(a)*.165,.21,5,0,0,a-Math.PI/2)}
   K.cyl(.035,.045,.16,S.dk,0,.24,-.1,8);K.cyl(.055,.035,.04,A,0,.25,-.03,8);grip(K,0x3d7a63,-.03,.24);K.box(.05,.12,.06,0x3d7a63,0,-.13,.3);guard(K,A);if(m.mag)K.ring(.16,.018,A,0,.06,.1);if(m.scope)scope(K,A,.2,.12);return[.06,.6]},
  // 번개 창: 수정이 박힌 두 갈래 발사기
  spear(K,A,m){K.box(.08,.1,.3,S.dk,0,.03,.0);for(const x of[-1,1]){K.box(.028,.05,.52,S.cr,x*.085,.04,.42,0,-x*.05);K.cone(.035,.2,S.lt,x*.072,.04,.76,4);K.box(.034,.056,.05,A,x*.09,.04,.24);K.box(.034,.056,.05,A,x*.08,.04,.56)}K.box(.2,.06,.06,S.br,0,.04,.16);
   K.on('g');K.gem(.05,2.6,0x8ff0ff,0,.04,.36);K.gem(.03,1.6,0xe8fdff,0,.04,.56);K.cyl(.02,.02,.2,0x59c8ff,0,.095,.0,6);K.on('m');for(let i=0;i<4;i++)K.ring(.062,.012,S.br,0,.04,-.08+i*.055,10);grip(K,S.w2,-.05,.2);guard(K,S.br);K.box(.06,.09,.2,S.w2,0,0,-.24,.16);K.gem(.03,1.2,A,0,.03,-.36);
   if(m.mag){K.on('g');K.gem(.03,1.6,0x8ff0ff,.06,-.02,.05);K.gem(.03,1.6,0x8ff0ff,-.06,-.02,.05);K.on('m')}if(m.scope)scope(K,A,.09,.02);return[.04,.84]},
  // 적과 분신이 드는 긴 총
  musket(K,A){K.cyl(.03,.034,.72,S.st,0,.045,.44);K.box(.06,.05,.62,S.wd,0,.0,.36);for(const z of[.2,.42,.62])K.box(.07,.075,.025,S.br,0,.02,z);K.cyl(.045,.032,.06,S.br,0,.045,.79);K.box(.07,.1,.16,S.dk,0,.01,.0);K.box(.025,.07,.03,S.br,.03,.085,-.02,-.5);K.box(.065,.08,.16,S.wd,0,-.02,-.13,.25);K.box(.07,.13,.18,S.wd,0,-.06,-.27,.15);guard(K,S.br,.04);return[.045,.83]}};
 function get(t,r,m){const key=t+r+(m.bar?1:0)+(m.mag?1:0)+(m.scope?1:0);if(cache[key])return cache[key];const K=kit(),A=AC[r],tip=B[t](K,A,m);
  if(m.bar&&t!=='rocket'){const R=t==='shotgun'?.095:t==='mg'?.1:t==='furnace'?.17:t==='spear'?.1:.06;K.tube(R,R*.72,.07,S.dk,0,tip[0],tip[1]-.01,8);K.tube(R*1.12,R*.72,.02,A,0,tip[0],tip[1]+.03,8)}else if(m.bar)K.tube(.15,.12,.05,A,0,.1,.6,12);
  // 전설은 빛나는 줄, 희귀 이상은 빛나는 보석
  if(r>=2){K.on('g');const c=r>2?0xffd050:0x6fc0ff;K.gem(.026,1.5,c,0,.02,-.1);for(const x of[-1,1])K.gem(.024,1.8,c,x*(t==='mg'?.085:t==='rocket'?.12:t==='furnace'?.16:.065),t==='rocket'?.1:.03,.03)}
  return cache[key]={m:merge(K.L.m),g:K.L.g.length?merge(K.L.g):null,s:K.L.s.length?merge(K.L.s):null,tip}}
 // 마법 지팡이: 원점이 손잡이, 위(+y)로 선다. 구슬과 떠도는 조각은 원소 색(불·얼음)을 따라 바뀐다
 function staff(h,r){const k='staff'+r;if(h.userData.gk===k)return;h.userData.gk=k;const sf=h.children[0],orb=h.userData.orb,A=AC[r],K=kit();sf.scale.setScalar(1.25);
  K.cyl(.034,.03,.5,S.w2,0,0,-.15,7);K.cyl(.042,.034,.5,S.wd,0,0,.35,7);K.cyl(.05,.042,.46,S.wd,0,0,.83,7);K.cone(.045,.12,S.br,0,0,-.46,6,-Math.PI/2);K.cyl(.05,.05,.05,S.br,0,0,-.38);
  for(let i=0;i<14;i++){const a=i*.62;K.box(.03,.022,.05,A,Math.cos(a)*.047,Math.sin(a)*.047,.2+i*.052,0,0,a)}for(const z of[-.1,.0,.1])K.cyl(.047,.047,.035,S.rd,0,0,z,8);
  K.cyl(.085,.05,.09,S.br,0,0,1.08,8);for(let i=0;i<4;i++){const a=i/4*TAU+.4,c=Math.cos(a),s=Math.sin(a);K.box(.034,.05,.17,S.wd,c*.125,s*.125,1.16,-s*.5,c*.5,0);K.box(.03,.044,.17,S.br,c*.165,s*.165,1.31,0,0,a);K.cone(.03,.16,A,c*.145,s*.145,1.45,5,Math.PI/2+s*.35,0,-c*.35)}
  sf.clear();const b=mesh(merge(K.L.m).rotateX(-Math.PI/2),MT);sf.add(b);orb.geometry=new THREE.OctahedronGeometry(.1,0).scale(1,1.5,1);orb.position.set(0,1.34,0);sf.add(orb);
  const sp=new THREE.Group();sp.name='gspin';sp.position.y=1.34;const sg=new THREE.OctahedronGeometry(.03,0).scale(1,1.9,1);for(let i=0;i<3+(r>1?2:0);i++){const a=i/(3+(r>1?2:0))*TAU,o=new THREE.Mesh(sg,orb.material);o.position.set(Math.cos(a)*.3,(i%2)*.1-.05,Math.sin(a)*.3);sp.add(o)}sf.add(sp)}
 // 손에 든 총 h의 속(배율 묶음)을 바꿔 낀다
 return{B,K:{rocket:.72,furnace:.76,shotgun:.9,spear:.88,mg:.95},staff,set(h,t,r=0,m={}){if(!B[t])t='musket';const key=t+'|'+r+'|'+(m.bar?1:0)+(m.mag?1:0)+(m.scope?1:0);if(h.userData.gk===key)return;h.userData.gk=key;const gn=h.children[0],d=get(t,r,m);gn.clear();const b=mesh(d.m,MT);gn.add(b);if(d.g){const g=mesh(d.g,GL,false);gn.add(g)}if(d.s){const s=mesh(d.s,MT);s.name='gspin';s.position.y=.02;gn.add(s)}const tp=new THREE.Object3D();tp.name='gtip';tp.position.set(0,d.tip[0],d.tip[1]);gn.add(tp)}}})();
