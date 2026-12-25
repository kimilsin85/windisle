#!/usr/bin/env python3
"""픽셀 이펙트를 index.html에 넣는다. 사용: apply.py <index.html> [pxf.inline.js]  (개발본·출시본 공용, 두 번 실행하면 멈춤)"""
import sys,os
f=sys.argv[1];inl=open(sys.argv[2] if len(sys.argv)>2 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'pxf.inline.js'),encoding='utf8').read()
s=open(f,encoding='utf8').read()
if 'PXF.boss' in s:sys.exit('이미 적용됨')
old='const PXF=' in s # 마법 4종만 들어간 판이면 모듈만 바꾸고 보스 부분을 더한다
def r(a,b):
    global s
    n=s.count(a)
    if n!=1:sys.exit(f'{n}곳 일치(1곳이어야 함): {a[:80]}')
    s=s.replace(a,b)
if old:
    a=s.index('/* ================= 픽셀 이펙트 (pxfx.js');s=s[:a]+inl+s[s.index('function gfxCrowd(dt){',a):]
else:
    r("function gfxCrowd(dt){",inl+"function gfxCrowd(dt){")
    r("function fireBurst(p,sz){","function fireBurst(p,sz){if(PXF.on){PXF.fire(p,sz);return}")
    r("function iceBurst(p,sz){","function iceBurst(p,sz){if(PXF.on){PXF.ice(p,sz);return}")
    r("function boomSphere(p,R,life=.7){","function boomSphere(p,R,life=.7){if(PXF.on)return;")
    r(" boomFx(p,V(0,1,0));for(let i=0;i<10;i++)puff(p.clone(),{c:[0xffe08a"," if(PXF.on)PXF.explode(p,R);else{boomFx(p,V(0,1,0));for(let i=0;i<10;i++)puff(p.clone(),{c:[0xffe08a")
    r("puff(p.clone(),{c:0x3a3632,s:.35,v:V(rv(14),5+Math.random()*9,rv(14)),life:.9});","puff(p.clone(),{c:0x3a3632,s:.35,v:V(rv(14),5+Math.random()*9,rv(14)),life:.9})}")
    r("function zap(a,b){","function zap(a,b){if(PXF.on){PXF.zap(a,b);sfx('zap',null,{v:.4,vo:6,cd:.02});return}")
    r("d.position.set(p.x,y+.06,p.z);scene.add(d);","d.position.set(p.x,y+.06,p.z);scene.add(d);d.visible=!PXF.on;")
    r("  for(let j=0;j<3;j++)if(Math.random()<.7){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*f.R;puff(V(f.x","  if(PXF.on)PXF.flames(f,dt);else for(let j=0;j<3;j++)if(Math.random()<.7){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*f.R;puff(V(f.x")
    r(" puff(from.clone(),{tx:'glow',c:MAGI.el==='fire'?0xffb050:0xbff0ff"," if(PXF.on)PXF.cast(from,MAGI.el);else{puff(from.clone(),{tx:'glow',c:MAGI.el==='fire'?0xffb050:0xbff0ff")
    r("c2:MAGI.el==='fire'?0xff3a10:0x7fd8ff,s:.35,v:V(rv(2),rv(2)+1,rv(2)),life:.35,add:1,rot:true});","c2:MAGI.el==='fire'?0xff3a10:0x7fd8ff,s:.35,v:V(rv(2),rv(2)+1,rv(2)),life:.35,add:1,rot:true})}")
    r("t:0,life:2.5,dmg:S.dmg*mul});","t:0,life:2.5,dmg:S.dmg*mul});if(PXF.on)PXF.proj(MAGI.proj[MAGI.proj.length-1]);")
    r("t:0,life:1.6,dmg:S.dmg*mul});","t:0,life:1.6,dmg:S.dmg*mul});if(PXF.on)PXF.proj(MAGI.proj[MAGI.proj.length-1]);")
    r("  if(r.k==='fb'){puff(p.clone()","  if(r.px)PXF.trail(r,dt);else if(r.k==='fb'){puff(p.clone()")
    r("  if(r.k==='ib'){puff(p.clone()","  if(!r.px&&r.k==='ib'){puff(p.clone()")
    r("  if(end){scene.remove(r.m);MAGI.proj.splice(i,1);","  if(end){PXF.stop(r);scene.remove(r.m);MAGI.proj.splice(i,1);")
    r("freezeA(a,2)}}steamAt(p,7);\n","freezeA(a,2)}}steamAt(p,7);if(PXF.on)PXF.nova(p);else{\n")
    r("iceBurst(V(PL.x,PL.y+.8,PL.z),1.2);sflash('rgba(150,220,255,.6)',.55,.4);","iceBurst(V(PL.x,PL.y+.8,PL.z),1.2)}sflash('rgba(150,220,255,.6)',.55,.4);")
    r("camUpdate(dt);if(FM)fishCam(cam,dt);if(TUTCAM)TUTCAM(cam);if(window.__camOv)window.__camOv(cam);","camUpdate(dt);if(FM)fishCam(cam,dt);if(TUTCAM)TUTCAM(cam);if(window.__camOv)window.__camOv(cam);PXF.update(paused?0:dt);")
    r(" try{await loadAll()}"," PXF.load();try{await loadAll()}")
    r("Quaternius · CC0 · ","Quaternius · CC0 · 이펙트: pixelfx (MIT) · ")
    r("window.__W={","window.__W={PXF,firePatch,fireBurst,iceBurst,zap,")
# ---- 보스 ----
r("setTimeout(()=>{if(a.dead||PL.dead)return;if(Math.hypot(PL.x-a.x,PL.z-a.z)<reach+.9","setTimeout(()=>{if(a.dead||PL.dead)return;const hp=V(a.x+Math.sin(a.h)*reach*.7,0,a.z+Math.cos(a.h)*reach*.7);hp.y=terrainH(hp.x,hp.z)+.02;if(PXF.boss)PXF.slam(V(a.x,hp.y,a.z),hp,reach);if(Math.hypot(PL.x-a.x,PL.z-a.z)<reach+.9")
r("sfx('thud',V(a.x,0,a.z),{v:.7,rate:.6});puff(V(a.x+Math.sin(a.h)*reach*.7","sfx('thud',V(a.x,0,a.z),{v:.7,rate:.6});if(!PXF.boss)puff(V(a.x+Math.sin(a.h)*reach*.7")
r("for(let i=0;i<9;i++){const a=h-1+i*.25;puff(","if(PXF.boss)PXF.sweep(V(b.x,terrainH(b.x,b.z),b.z),h,R);else for(let i=0;i<9;i++){const a=h-1+i*.25;puff(")
r("w.state='chase';for(let k=0;k<6;k++)puff(","w.state='chase';if(PXF.boss)PXF.appear(V(w.x,terrainH(w.x,w.z),w.z));else for(let k=0;k<6;k++)puff(")
# 쌍두 오크 화염구
r("t:0,dm:a.dm||1,src:a});a.chg=null;","t:0,dm:a.dm||1,src:a});if(PXF.boss)PXF.ballOn(f.g,p=f.g.position,d,1.5);a.chg=null;")
r("const c=a.chg,f=c.f,p=f.g.position.clone(),tg=","let p=a.chg.f.g.position.clone();const c=a.chg,f=c.f,tg=")
r("b.f.update(T);if(Math.random()<dt*(fxHi()?30:14))","b.f.update(T);if(PXF.boss)PXF.ballBits(p,1.2,dt);else if(Math.random()<dt*(fxHi()?30:14))")
r("explode(p,2.8,0,{pl:14*b.dm,own:false});for(","explode(p,2.8,0,{pl:14*b.dm,own:false});if(!PXF.on)for(")
# 보스 처치
r("boomSphere(e.c,7,.9);fireBurst(e.c,1.6);","if(PXF.boss)PXF.bossDie(e.c);else{boomSphere(e.c,7,.9);fireBurst(e.c,1.6)}")
r(" if(a.type==='boss'){bossDeath(a,base);return}"," if(a.type==='boss'){bossDeath(a,base);return}if(PXF.boss&&bigT(a.type))setTimeout(()=>{PXF.bossDie(base);sfx('explosion-big',base,{v:.9,r:120});shake=Math.max(shake,.7)},450);")
r("col.position.set(base.x,base.y+19,base.z);scene.add(col);","col.position.set(base.x,(PXF.boss?terrainH(base.x,base.z):base.y)+19,base.z);scene.add(col);")
r("e.col.material.opacity=k<.15?k/.15*.8:.8*(1-k);","e.col.material.opacity=(k<.15?k/.15*.8:.8*(1-k))*(PXF.boss?.4:1);")
# 크라켄
r("splash(f.p.clone(),true);for(let j=0;j<14;j++)","if(PXF.boss)PXF.water(f.p,3.1,5);else splash(f.p.clone(),true);if(!PXF.boss)for(let j=0;j<14;j++)")
r("splash(f.m.position.clone().setY(0),true);for(let j=0;j<10;j++)","if(PXF.boss)PXF.water(f.m.position.clone().setY(.1),3.4,3);else splash(f.m.position.clone().setY(0),true);if(!PXF.boss)for(let j=0;j<10;j++)")
r("q.y+=Math.sin(e*Math.PI)*28;f.m.position.copy(q);f.m.rotation.x+=dt*6;if(","q.y+=Math.sin(e*Math.PI)*28;if(PXF.boss){const d=q.clone().sub(f.m.position);if(!f.px)f.px=PXF.ballOn(f.m,f.m.position,d,2.6);else if(d.lengthSq()>1e-6)f.px.dir.copy(d).normalize();PXF.ballBits(q,2.4,dt)}f.m.position.copy(q);f.m.rotation.x+=dt*6;if(!PXF.boss&&")
r("explode(f.b.clone().add(V(0,.6,0)),3.2,0,{pl:14,own:false});","explode(f.b.clone().add(V(0,.6,0)),3.2,0,{pl:14,own:false});if(PXF.boss&&waveH(f.b.x,f.b.z)>terrainH(f.b.x,f.b.z))PXF.water(f.b,1.7);")
# 마왕성
r(" for(let i=0;i<30;i++)puff(V(a.x+rv(3),DKA.y+.3,a.z+rv(3))"," if(PXF.boss)PXF.dkIntro(V(a.x,DKA.y,a.z),type!=='dkmoon');else for(let i=0;i<30;i++)puff(V(a.x+rv(3),DKA.y+.3,a.z+rv(3))")
r("scene.add(m);DK.P.push({k:kind,","scene.add(m);if(PXF.boss)PXF.shot(m,dir,kind!=='blade',kind==='blade'?1.15:1.1);DK.P.push({k:kind,")
r("  if(Math.random()<.5)puff(q.clone(),{tx:'glow',c:p.k==='blade'?0xa070ff","  if(PXF.boss)PXF.shotTrail(q,p.v,p.k!=='blade',dt);else if(Math.random()<.5)puff(q.clone(),{tx:'glow',c:p.k==='blade'?0xa070ff")
r("  if(gone){for(let k=0;k<5;k++)puff(","  if(gone){if(PXF.boss)PXF.shotHit(q.clone(),p.k!=='blade');else for(let k=0;k<5;k++)puff(")
r("DK.holes.push({g,r1,r2,x,z,t:0,life:4.6,hit:0,fl});","DK.holes.push({g,r1,r2,x,z,t:0,life:4.6,hit:0,fl});if(PXF.boss)PXF.hole(g,4.6);")
r("  if(Math.random()<.9){const a=Math.random()*TAU,r=6+Math.random()*4;","  if(PXF.boss)PXF.holeBits(h,dt);else if(Math.random()<.9){const a=Math.random()*TAU,r=6+Math.random()*4;")
r("DK.holes.splice(i,1);puff(h.g.position.clone()","DK.holes.splice(i,1);if(PXF.boss)PXF.dark(h.g.position,.8);else puff(h.g.position.clone()")
r("const arc=new THREE.Mesh(new THREE.RingGeometry(3,9.5","if(PXF.boss)PXF.moonSlash(V(a.x,DKA.y,a.z),a.hd,9.5);else{const arc=new THREE.Mesh(new THREE.RingGeometry(3,9.5")
r("DK.FX.push({m:arc,t:0,life:.35,k:'fx'});","DK.FX.push({m:arc,t:0,life:.35,k:'fx'})}")
r("a.vis=1;for(let i=0;i<20;i++)puff(","a.vis=1;if(PXF.boss)PXF.dark(V(a.x,DKA.y,a.z),.85,1);else for(let i=0;i<20;i++)puff(")
r("ringFx(V(a.x,DKA.y,a.z),0xff3a6a,5.5,.5);for(let i=0;i<18;i++)puff(","if(PXF.boss)PXF.blink(V(a.x,DKA.y,a.z),4.6,1);else ringFx(V(a.x,DKA.y,a.z),0xff3a6a,5.5,.5);if(!PXF.boss)for(let i=0;i<18;i++)puff(")
r("c.sd=s;for(let i=0;i<16;i++)puff(","c.sd=s;if(PXF.boss)PXF.dark(V(c.x,DKA.y,c.z),.8);else for(let i=0;i<16;i++)puff(")
r("if(a.type==='dkshade'){for(let i=0;i<14;i++)puff(","if(a.type==='dkshade'){if(PXF.boss)PXF.dark(V(a.x,DKA.y,a.z),.7);else for(let i=0;i<14;i++)puff(")
r(" boomSphere(p,6,.8);SLOWT=.9;"," if(PXF.boss)PXF.dkDie(V(a.x,DKA.y,a.z),a.type!=='dkmoon');else boomSphere(p,6,.8);SLOWT=.9;")
r(" for(let i=0;i<40;i++)puff(p.clone(),{tx:'glow',c:a.type==='dkmoon'"," if(!PXF.boss)for(let i=0;i<40;i++)puff(p.clone(),{tx:'glow',c:a.type==='dkmoon'")
open(f,'w',encoding='utf8').write(s);print('적용 완료')
