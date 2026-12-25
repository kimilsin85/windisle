# pxfx.js 만들기
`pxfx.js`는 [pixelfx](https://github.com/patch-gg/pixelfx)(MIT)의 이펙트 13종과 번개 그리기 코드를 묶은 파일입니다. 고칠 때는 `entry.js`를 수정한 뒤 다시 묶습니다.
```
git clone https://github.com/patch-gg/pixelfx <폴더>
npx esbuild tools/pxfx/entry.js --bundle --minify --alias:pixelfx=<폴더>/src --banner:js="/*! pixelfx (MIT) - tools/pxfx/LICENSE-pixelfx */" --outfile=pxfx.js
```

# index.html에 넣기
`index.html`은 개발본에서 만들어지므로, 화면 쪽 코드(`pxf.inline.js`)는 개발본에 `apply.py`로 넣습니다. 바꿀 자리가 정확히 한 곳씩 있는지 확인하고, 아니면 파일을 건드리지 않고 멈춥니다.
```
python3 tools/pxfx/apply.py <개발본 index.html>
```
마법 4종만 들어간 판(2026.12.25-1317)에 실행하면 `PXF` 모듈을 새것으로 바꾸고 보스 부분만 더합니다.

그림판은 두 묶음입니다. 마법 묶음이 준비되면 `PXF.on`, 보스 묶음까지 준비되면 `PXF.boss`가 켜지고, 그 전에는 예전 이펙트가 나옵니다.

주소 뒤에 `?nopx`를 붙이면 예전 이펙트로 실행됩니다(비교용).
