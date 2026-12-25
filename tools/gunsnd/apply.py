#!/usr/bin/env python3
"""총소리를 index.html에 넣는다(새 총 모양이 들어간 1414 이후 판에). 사용: apply.py <index.html>  바꿀 자리가 한 곳씩이 아니면 파일을 건드리지 않고 멈춘다"""
import sys,os
D=os.path.dirname(os.path.abspath(__file__));f=sys.argv[1]
s=open(f,encoding='utf8').read()
if 'const GSN=' in s:sys.exit('이미 적용됨')
def r(a,b):
    global s
    n=s.count(a)
    if n!=1:sys.exit(f'{n}곳 일치(1곳이어야 함): {a[:80]}')
    s=s.replace(a,b)
r("function pfxBuf(n,v){",open(os.path.join(D,'gsnd.inline.js'),encoding='utf8').read()+"function pfxBuf(n,v){const q=GSN.rec[n];if(q)return q[v%q.length];")
r("function sfx(n,p,o={}){if(!AC||muted)return null;let vol=o.v??.6,pan=0;","function sfx(n,p,o={}){if(!AC||muted)return null;let vol=o.v??.6,pan=0;if(GSN.on&&GSN.al[n]){vol*=GSN.al[n][1];n=GSN.al[n][0]}")
r("audioInit();fxPreload();","audioInit();fxPreload();GSN.load();")
r("function gunSfx(t){","function gunSfx(t){if(GSN.on){GSN.gun(t);return}")
r("if(gun){if(W.fb){sweep(260,60,.5,.5,'sawtooth')","if(gun){if(W.fb&&!GSN.on){sweep(260,60,.5,.5,'sawtooth')")
r("function sEnGun(p){","function sEnGun(p){if(GSN.on){sfx('g-enemy',p,{v:.75,jit:.07,vo:6,cd:.02});return}")
r("sfx('gunshot',null,{v:.3,rate:1.35,cd:.05,vo:3})","sfx(GSN.on?'g-dual':'gunshot',null,{v:.3,rate:GSN.on?1:1.35,cd:.05,vo:3})")
r("sfx('gunshot',p,{v:.5,rate:.95,jit:.06,vo:6,cd:.02})","sfx(GSN.on?'g-pistol':'gunshot',p,{v:.5,rate:.95,jit:.06,vo:6,cd:.02})")
r("sfx('gunshot',p,{v:.32,rate:1.15,jit:.08,vo:6,cd:.03})","sfx(GSN.on?'g-pistol':'gunshot',p,{v:.32,rate:1.15,jit:.08,vo:6,cd:.03})")
r("if(h>.4)sfx('gunshot',null,","if(h>.4&&!GSN.on)sfx('gunshot',null,")
r("MAG.ar=0;MAG.pf=0;sfx('reload',null,{v:.55});sfx('reload',null,{v:.45,dl:.5,cd:0})}","MAG.ar=0;MAG.pf=0;if(GSN.on)GSN.reload(curW().t,MAG.rt);else{sfx('reload',null,{v:.55});sfx('reload',null,{v:.45,dl:.5,cd:0})}}")
r("sfx('reload',null,{v:.6,rate:1.4});","if(GSN.on)GSN.quick(curW().t);else sfx('reload',null,{v:.6,rate:1.4});")
r("function equip(id,quiet){","function equip(id,quiet){GSN.stop();")
open(f,'w',encoding='utf8').write(s);print('적용 완료')
