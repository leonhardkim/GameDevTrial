# 오늘 저녁은 아홉 명

> 저녁 종은 다 모일 때까지 친다.

바닷가 마을 종점식당의 주인 도담이 저녁밥 먹을 여덟 명을 데리러 간다. 하늘이 입을 벌려 마을을 먹어 치우기 전에. 쓰러지면 밤의 장터에서 깨어나고, 달이 지면 같은 저녁으로 돌아온다. 식탁의 빈 의자가 하나씩 찬다.

혼자, 네트워크 없이, 한 손으로 하는 2D 회귀 성장 액션. Android APK와 PC 브라우저에서 같은 코드로 돈다.

## 해 보기

| 하고 싶은 것 | 명령 |
|---|---|
| PC에서 바로 실행 | `node tools/serve.mjs` 후 http://127.0.0.1:8123 |
| APK 만들기 | `node tools/build-apk.mjs` → `dist/dinner-for-nine.apk` |
| 규칙 시험 | `node --test tests/core.test.mjs` |
| 대사 검사 | `node tools/check-scenes.mjs` |
| 완주 시뮬레이션 한 판 | `node tools/bot.mjs 0 <시드> <실력 0~1>` |
| 실력별 여러 판 | `node tools/bot.mjs 4` |
| 연결된 기기에서 시험 | `node tools/device-test.mjs --serial <시리얼>` |

필요한 것: Node 22 이상. APK는 Android SDK(build-tools, platform 36)와 JDK 17 이상(Android Studio에 든 것도 된다). 내려받는 패키지는 없다.

## 조작

| | 터치 | 키보드 | 게임패드 |
|---|---|---|---|
| 이동 | 화면 아무 데나 누르고 끌기 | WASD, 방향키 | 왼쪽 스틱 |
| 대시 | 오른쪽 아래 버튼 | Space, Shift | B, RT |
| 말 걸기 | 뜨는 버튼 | E, Enter | A |
| 멈춤 | 오른쪽 위, 뒤로가기 | Esc, P | |

공격은 자동이다. 사람에게 다가가면 손을 잡는다.

## 폴더

```
game/src/core   규칙(화면을 모른다)      game/src/data   수치, 지형, 대사
game/src/view   그림, 화면, 입력         game/src/audio  음악과 효과음 합성
game/debug      개발 도구(일반 APK에서 빠진다)
android         WebView 껍데기           tools, tests    빌드, 시뮬레이터, 시험
docs            설계와 결정, 시험 결과
```

- 설계와 결정 이유: [docs/DESIGN.md](docs/DESIGN.md)
- 모듈 계약: [docs/CONTRACT.md](docs/CONTRACT.md)
- 시험 결과와 알려진 문제: [docs/QA.md](docs/QA.md)
- 에셋과 AI 사용 기록: [docs/ASSETS.md](docs/ASSETS.md)
