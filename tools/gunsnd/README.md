# 총소리
- `gsnd.js`(저장소 맨 위): 공개 녹음을 편집한 소리 18종 36개, 약 340KB. 게임을 시작할 때 한 번 받아 푼다. 없으면 기존 합성음이 나온다(`?nosnd`로 강제).
- 넣기: 새 총 모양이 들어간 판(2026.12.25-1414 이후)에 `python3 tools/gunsnd/apply.py <index.html>` 를 실행하고 `gsnd.js`를 index.html 옆에 둔다.
- 다시 만들기: `python3 tools/gunsnd/build.py <녹음 폴더> gsnd.js [wav 폴더]`

## 출처(모두 OpenGameArt, CC0. 표기 의무 없음)
| 폴더 | 자료 |
|---|---|
| ffsl | https://opengameart.org/content/the-free-firearm-sound-library |
| rel | https://opengameart.org/content/gun-reload-sounds |
| sgr | https://opengameart.org/content/shotgun-reload-sound-effects |
| bang | https://opengameart.org/content/25-cc0-bang-firework-sfx |
| chunk | https://opengameart.org/content/chunky-explosion |
