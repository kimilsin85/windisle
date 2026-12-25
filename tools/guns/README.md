# 총 모양과 총 이펙트
- `guns.inline.js`: 무기별 모델(`GUNM`). 권총·쌍권총·산탄총·기관총·로켓 런처·화로포·번개 창·지팡이, 적이 드는 긴 총(`musket`). 희귀도에 따라 장식 색, 부품(총열·탄창·조준경)에 따라 겉모양이 바뀐다. 한 자루는 합친 그물 1~3개.
- 총 이펙트는 `tools/pxfx`의 `entry.js`(guns 묶음)와 `pxf.inline.js`(`PXF.gunFire`, `bullet`, `hit`, `charge`)에 있다. `PXF.gun`이 켜지기 전에는 예전 이펙트가 나온다.
- 넣기: 보스 픽셀 이펙트까지 들어간 판(2026.12.25-1352)에 `python3 tools/guns/apply.py <index.html>` 를 실행하고 `pxfx.js`를 새 파일로 바꾼다.
