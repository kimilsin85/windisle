#!/usr/bin/env python3
"""총 모양과 총 이펙트를 index.html에 넣는다(픽셀 보스 이펙트가 들어간 판에). 사용: apply.py <index.html>  바꿀 자리가 한 곳씩이 아니면 파일을 건드리지 않고 멈춘다"""
import sys,os
D=os.path.dirname(os.path.abspath(__file__));f=sys.argv[1];rd=lambda n:open(os.path.join(D,n),encoding='utf8').read()
s=open(f,encoding='utf8').read()
if 'const GUNM=' in s:sys.exit('이미 적용됨')
if 'PXF.boss' not in s:sys.exit('먼저 tools/pxfx/apply.py 를 적용하세요')
def r(a,b):
    global s
    n=s.count(a)
    if n!=1:sys.exit(f'{n}곳 일치(1곳이어야 함): {a[:80]}')
    s=s.replace(a,b)
# ---- 모양 ----
r("function setTool(c,k){",rd('guns.inline.js')+"function setTool(c,k){")
r("arm.add(h);c.tools.gun=h}","arm.add(h);c.tools.gun=h;GUNM.set(h,'musket')}")
r("if(g&&g.children[0])g.children[0].scale.setScalar(2.6*(curW().sc||1));dualGun()}","if(g&&g.children[0]){const W=curW(),it=curItem();GUNM.set(g,W.t,it?it.r:0,it?it.m:{});g.children[0].scale.setScalar(2.6*(W.sc||1)*(GUNM.K[W.t]||1))}dualGun()}")
r("if(PL.lgun&&PL.lgunC!==PL.c){PL.lgun=null}const g=PL.c.tools&&PL.c.tools.gun;","const g=PL.c.tools&&PL.c.tools.gun;if(PL.lgun&&(PL.lgunC!==PL.c||g&&PL.lgun.userData.gk!==g.userData.gk)){PL.lgun.removeFromParent();PL.lgun=null}")
r("const g=PL.c.tools&&PL.c.tools.gun;const f=V(Math.sin(PL.h),0,Math.cos(PL.h));if(g&&g.visible){const w=g.getWorldPosition(V(0,0,0));","const f=V(Math.sin(PL.h),0,Math.cos(PL.h)),g=PL.lgun&&PL.lgun.visible&&GFX.hand?PL.lgun:PL.c.tools&&PL.c.tools.gun;if(g&&g.visible){const tp=g.getObjectByName('gtip');if(tp){const w=tp.getWorldPosition(V(0,0,0)),dx=w.x-PL.x,dz=w.z-PL.z;if(w.y-PL.y>.4&&w.y-PL.y<3.6&&dx*f.x+dz*f.z>.4&&Math.hypot(dx,dz)<4.5)return w}const w=g.getWorldPosition(V(0,0,0));")
r(" GFX.recoil=Math.max(0,GFX.recoil-dt*(GFX.recoil*9+1.5));"," if(g&&g.visible&&GFX.heat>0){const sp=g.getObjectByName('gspin');if(sp)sp.rotation.z+=dt*(6+34*GFX.heat)}{const sf=PL&&PL.c.tools&&PL.c.tools.staff,sp=sf&&sf.visible&&sf.getObjectByName('gspin');if(sp){sp.rotation.y+=dt*1.6;sf.userData.orb.rotation.y-=dt*.9}}\n GFX.recoil=Math.max(0,GFX.recoil-dt*(GFX.recoil*9+1.5));")
# 반동 때 총구가 땅으로 내려가던 방향을 위로 튀게 바꾼다
r("g.rotation.copy(g.userData.br);g.rotation.x-=k*.35}","g.rotation.copy(g.userData.br);g.rotation.x+=k*.2}")
# ---- 지팡이 ----
r("if(v.y>PL.y+.8&&v.y<PL.y+2.6&&Math.hypot(v.x-PL.x,v.z-PL.z)<1.6)return v}","if(v.y>PL.y+.8&&v.y<PL.y+3.2&&Math.hypot(v.x-PL.x,v.z-PL.z)<2.6)return v}")
r("if(t&&t.userData.orb)t.userData.orb.material.color.setHex(MAGI.el==='fire'?0xff7a1a:0x7fd8ff)}","if(t&&t.userData.orb){const it=curItem();GUNM.staff(t,it?it.r:0);t.userData.orb.material.color.setHex(MAGI.el==='fire'?0xff7a1a:0x7fd8ff)}}")
# ---- 이펙트: PXF 모듈을 새것으로 바꾸고 총 부분을 부른다 ----
a=s.index('/* ================= 픽셀 이펙트 (pxfx.js');s=s[:a]+rd('../pxfx/pxf.inline.js')+s[s.index('function gfxCrowd(dt){',a):]
r("function gunFire(W){const t=W.t,","function gunFire(W){if(PL.c.o.parent)PL.c.o.updateMatrixWorld(true);GFX.hand=W.dual?!GFX.hand:false;const t=W.t,")
r("fl.s.position.copy(mp);fl.s.visible=true;","fl.s.position.copy(mp);fl.s.visible=!PXF.gun;")
r(" // 연기\n const ns=Math.round("," if(PXF.gun)PXF.gunFire(t,mp,f,MAG.pf);\n // 연기\n const ns=PXF.gun?0:Math.round(")
r("if(t==='mg'&&GFX.heat>.65&&Math","if(!PXF.gun&&t==='mg'&&GFX.heat>.65&&Math")
r("(W.fb?.6+.6*FPOW:1):0})}\n","(W.fb?.6+.6*FPOW:1):0});if(PXF.gun)PXF.bullet(ARROWS[ARROWS.length-1],W.t,FPOW)}\n")
r("*atkMul()*.6,merc:1,hs:2,life:1.5});","*atkMul()*.6,merc:1,hs:2,life:1.5});if(PXF.gun)PXF.bullet(ARROWS[ARROWS.length-1],'pistol',0);")
r("if(!r.rk||r.fb)r.v.y-=9.8*dt;if(r.fb){puff(","if(!r.rk||r.fb)r.v.y-=9.8*dt;if(r.px&&r.rk)PXF.rtrail(r,dt);else if(r.fb){puff(")
r(" puff(p.clone(),{tx:'glow',c:0xffd27a,s:.5,life:.08,add:1});\n const n=Math.max("," if(PXF.gun)PXF.hit(p,kind);else puff(p.clone(),{tx:'glow',c:0xffd27a,s:.5,life:.08,add:1});\n const n=PXF.gun?0:Math.max(")
r(" if(q>.5)puff(p.clone(),{c:col,s:.5,"," if(q>.5&&!PXF.gun)puff(p.clone(),{c:col,s:.5,")
r("hsTing();puff(V(p.x,hy,p.z),","hsTing();if(PXF.gun)PXF.hit(V(p.x,hy,p.z),'foe',hs,r.bl);else puff(V(p.x,hy,p.z),")
# ---- 모으기: 번개 창은 조준 중에 모으기가 바로 취소되어 쏠 수 없었다 ----
r("if(!AIM.on||PL.dead||PL.aboard||curW().t!=='furnace'){","if(!AIM.on||PL.dead||PL.aboard||!curW().charge){")
r("CHG.orb.position.set(PL.x+Math.sin(PL.h)*1.2,PL.y+1.4,PL.z+Math.cos(PL.h)*1.2);","CHG.orb.position.copy(muzzlePos());const bl=!!curW().spear;if(PXF.gun)PXF.charge(CHG.orb.position,k,bl,dt);")
r("CHG.orb.material.color.setHex(k>=1?0xfff0a0:0xff8a1e);","CHG.orb.material.color.setHex(bl?(k>=1?0xe8fbff:0x59c8ff):k>=1?0xfff0a0:0xff8a1e);if(PXF.gun)CHG.orb.scale.multiplyScalar(.45);")
r(" if(Math.random()<.5)puff(CHG.orb.position.clone(),{c:0xff8a2a,"," if(!PXF.gun&&Math.random()<.5)puff(CHG.orb.position.clone(),{c:0xff8a2a,")
open(f,'w',encoding='utf8').write(s);print('적용 완료')
