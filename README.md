# 바람섬 개척기

PC 브라우저에서 즐기는 3D 섬 개척 샌드박스 게임입니다. 사냥, 집 짓기, 농사, 배 건조, 해전, 낚시를 할 수 있습니다.

- 엔진: Three.js r160 (CDN), 툰 셰이딩
- 에셋: Kenney, Quaternius CC0 모델 (`m/` 폴더), 땅·바위 질감은 Poly Haven CC0 (`m/g/`)
- 저장: 기본은 브라우저(localStorage)입니다. Firebase를 설정하면 구글 로그인 후 클라우드(Firestore)에 저장됩니다.

## 조작
| 키 | 동작 |
|---|---|
| WASD · Shift · Space(2단) | 이동 · 달리기 · 점프 |
| E (길게) | 상호작용 · 채집 · 손질 |
| 마우스 클릭 | 활 / 기관총(누르고 있기) |
| F | 배 승선·하선 |
| 배 위 W/S, A/D, Q/E, Space, G | 돛, 키, 포격, 용머리 포, 낚시 |
| Y | 탈출 |

## GitHub Pages로 공개
1. 저장소 **Settings → General → Danger Zone → Change visibility → Public**로 바꿉니다. 무료 요금제에서는 공개 저장소만 Pages를 쓸 수 있습니다.
2. **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**를 선택합니다.
3. 1~2분 뒤 `https://<아이디>.github.io/<저장소명>/`에서 실행됩니다.

## 구글 로그인 + 클라우드 저장 (Firebase, 무료)
1. https://console.firebase.google.com 에서 **프로젝트 추가**를 누릅니다. Google 애널리틱스는 꺼도 됩니다.
2. **빌드 → Authentication → 시작하기 → Google** 사용 설정을 켭니다.
3. **Authentication → 설정 → 승인된 도메인**에 `<아이디>.github.io`를 추가합니다.
4. **빌드 → Firestore Database → 데이터베이스 만들기**를 누릅니다. 위치는 `asia-northeast3`(서울)을 고르고 프로덕션 모드로 만듭니다.
5. Firestore의 **규칙** 탭에 `firestore.rules` 내용을 붙여 넣고 게시합니다.
6. **프로젝트 설정 → 내 앱 → 웹(</>) 앱 추가**에서 나온 `firebaseConfig`를 `firebase-config.js`에 붙여 넣습니다.

위 값(apiKey 등)은 비밀번호가 아니라 공개되어도 되는 식별자입니다. 데이터 보호는 `firestore.rules`가 맡습니다.

## 로컬 실행
```
python3 -m http.server 8000
```
실행 후 http://localhost:8000 에 접속합니다.
