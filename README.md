# 오늘 나에게 온 말씀 · 2027

몽골어 기본 화면과 한국어 인터페이스를 갖춘 개인 묵상 카드 앱입니다. 서버 계정이 필요 없습니다.

## 로컬 실행

Node.js 24 이상에서 저장소 루트에서 실행합니다. 기존 설치가 있다면 npm ci는 생략합니다.

```sh
npm ci
npm run dev
```

터미널에 표시된 /daily-word-card/ 주소를 엽니다. 화면 이동은 React 상태로 관리하므로 새로고침하면 시작 화면으로 돌아옵니다. 편집 중인 카드는 앨범에 먼저 저장하세요. 다른 주차 선택 시 현재 편집은 초기화됩니다.

## 사용과 저장

- 말씀 받기로 이번 주를 열거나 주간 목록과 마음별 메뉴에서 직접 선택합니다. 장절과 주제를 보고 묵상을 적고 카드를 꾸밉니다.
- 미리보기와 다운로드는 같은 Canvas PNG를 사용합니다. 일반은 1080 × 1350, 배경화면은 1080 × 1920입니다. 개인 사진은 비율을 유지하며 가운데를 기준으로 잘립니다. 다운로드가 지원되지 않으면 이미지를 길게 눌러 저장합니다.
- 앨범에서 미리보기를 누르면 다시 편집합니다. 수정 저장은 해당 카드를 덮어씁니다. 저장한 PNG는 앨범에서 직접 받을 수 있습니다.
- 이름과 언어는 localStorage, 카드와 원본 사진 및 PNG는 IndexedDB에 보관합니다. 기기·브라우저·사이트 주소별로 별도 보관됩니다. 데이터 삭제나 저장 공간 부족에 대비해 중요한 PNG는 따로 내려받으세요. 이 앱에는 외부 전송, 분석, 동기화 기능이 없습니다.

## 운영 전 검수

- src/data/weekly-plan-2027.json은 일요일부터 시작합니다. Asia/Ulaanbaatar 기준 1월 1~2일과 2027년 이전은 첫 주, 12월 26일 이후는 마지막 주를 사용합니다. 연도 밖은 미리보기입니다. 일간 확장 시 verses.json에 고유 ID를 추가하고 날짜별 계획과 model.ts의 선택 함수를 별도로 구성합니다.
- src/data/church-calendar-2027.json은 각 시작일 이후의 추천색입니다. 제공된 기준일을 반영한 초안입니다. 교단 절기표와 종려주일·고난주간 등의 세부 색을 대조하세요. 기존 그림 안에 인쇄된 십자가는 원본의 일부입니다. 편집기는 추가 장식만 제어합니다.
- src/locales/mn.json의 제목과 문구, verses.json의 몽골어 주제·장절, themes.json에 대응하는 마음 분류는 검수 전 초안입니다.
- АБ2013 본문은 비어 있습니다. 원문 대조 및 웹 공개, 공개 저장소 재배포, 사용자 PNG 제작 허가를 모두 확인하기 전에는 입력하지 마세요. 미승인 자료는 저장소에 두지 않습니다. /private/는 Git 제외 경로입니다.
- 허가 후 copyright.json에 승인 표기문 attribution과 web, png 승인 여부를 기록하고 각 항목에 source, verified, rightsStatus 값 approved 및 검수된 textMn을 반영합니다. 임의 번역과 수정은 금지합니다. Vite 설정에서 미승인 본문을 차단합니다.
- public/fonts의 Noto Sans 및 Noto Serif는 Google Fonts 저장소의 ofl/notosans 및 ofl/notoserif 원본입니다. 동봉한 SIL OFL 1.1 파일을 유지합니다. 기존 배경 4종은 확장자가 png인 JPEG입니다. 공개 전 배경 배포 권한도 확인합니다.

## 검증과 배포

```sh
npm run lint
node --test tests/plan.mjs
npm run build
npm run preview
git diff --check
git status
```

GitHub Desktop에서 daily-word-card의 main과 Changes를 확인하고 개인정보나 미승인 원문이 없는지 검토합니다. 요약을 입력하고 Commit to main으로 로컬 커밋합니다. 승인 후에만 Push origin을 실행합니다.

공개 승인 후 GitHub Settings → Pages → Source에서 GitHub Actions를 선택합니다. Actions → Publish approved site → Run workflow에서 main을 선택하면 검사와 빌드 후 dist를 배포합니다. 예상 주소는 https://sw100214-ux.github.io/daily-word-card/ 입니다. 푸시만으로는 이 워크플로가 실행되지 않습니다.
