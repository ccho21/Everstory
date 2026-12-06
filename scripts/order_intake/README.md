# order_intake — 주문 사진 인테이크

Shopify 주문의 Easify 업로드 사진을 `projects/{고객명 주문번호}/01_original/` 로
내려받고 리네임한다. 표준 라이브러리만 쓴다 (시스템 `python3` 3.9).

## ⚠ 왜 이게 급한가

Easify CDN(`cdn.tigren.com`) 은 업로드 **90일 후 객체를 삭제**한다.
응답 헤더로 확인됨:

```
x-amz-expiration: expiry-date="...", rule-id="ExpireAllObjectsAfterNinetyDays"
```

주문 데이터에는 URL 만 남고 사진 자체는 남의 서버에 세 들어 있다.
실제로 `#1001`·`#1002` 사진은 이미 **403** 이다.
**이 스크립트가 유일한 아카이브 경로다.**

## 클릭으로 쓰기

**프로젝트 루트의 `.command` 파일을 더블클릭하면** 브라우저에 화면이 뜬다
(현재 이름: `SHOPIFY_ORDER_DOWNLOAD.command`).

런처는 **이름이 아니라 자기 위치**로 `webui.py` 를 찾는다 — 그래서 **이름은 마음대로 바꿔도 되고**,
`포토샵누끼/` 와 `scripts/order_intake/` 둘 다에서 동작한다. 그 밖으로는 옮기지 말고,
다른 곳에서 쓰고 싶으면 **별칭(alias)** 을 만들 것. 못 찾으면 어디를 찾아봤는지 알려주고 멈춘다.

- **표**: 최근 주문 25건 + 상태(안 받음 / 완료 / 일부 유실) + **진행**(누끼 · 시트).
  안 받은 건 주황색 배경, 지금 손볼 칸은 주황 글씨
- **진행 열**은 폴더만 보고 만든다 — 별도 상태 파일이 없으니 손으로 갱신할 일도, 실제와
  어긋날 일도 없다. `누끼` = `02_cutout` 의 `_clean.psd`+`_sil.png` 페어 / `01_original` 사진,
  `시트` = `03_output` 의 `.ai` 개수. **네트워크 없이 2초마다 알아서 갱신**되므로 포토샵에서
  누끼를 저장하면 브라우저를 봤을 때 이미 반영돼 있다 (새로고침 버튼은 Shopify 재조회 담당)
- 맨 위 한 줄에 **지금 손볼 것**이 뜬다 — `주문 25건 · 안 받음 2 · 누끼 대기 3 · 시트 대기 1`.
  한 주문은 **가장 앞선 미완 단계 하나만** 센다 (누끼가 덜 끝났으면 시트 대기로 안 센다)
- **안 받은 주문 전부 받기** = `--all-new`
- **선택한 주문 받기** = 체크박스로 골라서
- **주소 라벨** = 체크한 주문으로 `--labels` 를 돌려 `projects/_labels.txt` 를 만들고
  `Everstory_address_labels.jsx` 를 Illustrator 로 연다 (파일 칸이 채워진 채, 템플릿 인쇄
  모드가 기본 선택된 채 뜬다 — 인쇄 후 Summa OPOS 컷). **라벨 칸 순서 = 표에 보이는 순서.**
  시작 칸은 실물 시트를 보고 손 입력 — 파일로 추적하지 않는다
- **폴더 열기** = 체크한 주문 폴더를 Finder 로
- **사진 인화** = 사각 사진을 Letter·A4 에 크기를 정해 놓는 화면으로 간다 — 아래 [사진 인화](#사진-인화-letter--a4) 참고
- **행별 작업 버튼** — 보드가 다음 단계 앱을 대상까지 챙겨서 열어준다. 작업 자체는 앱 안에서 수동:
  - `누끼` = 그 주문의 **누끼 안 된 원본만** Photoshop 으로 연다 (페어 있는 사진은 건너뜀.
    순번 `NN` 을 못 읽는 옛 파일명은 판정 불가라 전부 연다 — 빠뜨리는 쪽보다 낫다)
  - `합치기` = 그 주문의 **누끼 페어 `_clean.psd` 전부**를 번호 순으로 Photoshop 으로 연다 (페어가 0장이면 꺼짐).
    얼굴 탭에서 UXP 패널의 `일러스트 합치기` 를 누르면 일러스트와 나란히 Place Embedded 해서 `01_original` 에
    새 원본으로 저장한다 — 보드는 Photoshop 을 조작하지 못해 여는 것까지만 (2026-11-21,
    [플러그인 README](../../plugins/everstory_save/README.md#일러스트-합치기-2026-11-21))
  - `시트` = `Everstory_mixed.jsx` 를 Illustrator 로 열되 **폴더 선택 다이얼로그를 건너뛰고**
    그 주문의 `02_cutout` 이 이미 골라져 있다. 페어가 0장이면 앱을 띄우지 않고 로그로 알린다.
    폴더 전달은 osascript 가 `$.global.__EVERSTORY_LAUNCH__` 에 넣는다 — .jsx 가 읽자마자
    지우므로(consume-once) 다음 수동 실행이 옛 폴더로 열리는 일이 없다
  - `구성` = **Composed 미리보기** 화면으로 간다 (같은 창, 누끼 페어가 있어야 켜짐). 툴바 `구성 미리보기` 는 폴더를
    화면에서 고른다 — 아래 [구성 미리보기](#구성-미리보기-composed) 참고
- 아래 검은 칸에 진행 상황이 실시간으로 흐른다

### 구성 미리보기 (Composed)

주문 폴더의 누끼 페어로 `Everstory_range.jsx` 의 Composed 시트를 **미리 보고**, 고른 그대로 Illustrator 에서 만든다.

- **작업대 화면** (2026-12-03, 방식은 이것 하나 — `새 방식` 스위치와 예전 화면은 12-03 에 없앴다): 세 칸.
  왼쪽 = 주문(`자세히` 로 재질·옵션·원본) · 이름 · 사진(시트에 든 사진만, `고르기` 로 넣고 빼기 · 줄을 누르면 크기·장수 칸이 열린다).
  가운데 = 시트 **한 장씩**(여러 장이면 위 탭) + 손 편집. 오른쪽 = 사진별 장수 막대 · 배치 후보 · 이름 위치 · 만들기 전에 확인 · `Illustrator 에서 만들기`.
  머리의 `설정` 창 = 시트 머리말(고객 이름·주문번호·재질·날짜) · 흰 테두리 · **최대 크기** · **장수 맞추기**.
- **최대 크기** (2026-12-04 사용자 "2.5 로 하니까 너무 커"): 1.5 · 2 · 2.5″ 중, **기본 1.5″**, 주문마다 저장. 종류 범위의 위를 이 값에서 자른다
  (전신 1.25~2.5″ → 1.25~1.5″). 사진별로 직접 정한 크기는 그대로. 엔진·Illustrator 는 바뀌지 않았다 — 잘린 범위는 그 사진의 `sizeRange` 로 엔진에 간다.
- **크기 바닥** (2026-12-04 사용자 "전신·상반신은 절대로 0.75 없음, 최소 1부터. 오직 얼굴만 0.75. 데코는 예외"): 얼굴·반려동물 얼굴만 0.75″,
  나머지 사진은 1″ 아래로 안 간다 — 자동 범위 · 직접 고르는 크기 칸 · 손 편집 `작게` · 사진 넣기 · 저장된 손 편집(막음) 다섯 곳 모두.
- **장수 맞추기** (2026-12-03, 기본 켬): 디자인마다 장수가 비슷하게(같은 종류끼리 1장 차이 안). 엔진 `_composedBalanceRange` 가 있을 때만 보인다.
- **손 편집**: 시트에서 스티커·데코·이름을 끌어 옮기고, 골라서 `작게`·`크게`·`빼기`·사진/데코 넣기·바꾸기. 간격은 사각형이 아니라
  **칼선 윤곽**(`.evcut`)으로 잰다 — 빈 모서리는 겹쳐도 된다. 간격(1.5mm + 양쪽 흰 테두리)이 모자라거나 시트 밖이면 **빨간 칼선 윤곽**
  (그림 없는 이모지 데코·글자 타일 이름은 빨간 사각형, 12-04) + 만들기가 막힌다. 고친 판은 주문마다 저장된다.
- **자동 배치 맞물림** (2026-12-04): 엔진도 칼선 윤곽끼리 간격으로 놓는다 — 박스가 겹쳐도 칼선 간격이 남으면 그 자리를 쓴다
  (실제 칼선 200판 시뮬 +18%, 장수 차 그대로). 격자·윤곽 없는 사진·대화창 실행은 예전 박스 배치. 칼선 캐시가 없는 사진은
  실루엣 윤곽(원본 해상도 · 여유 긴 변의 1.5%)으로 맞물린다. 상세 = `docs/master_board_requirements.md` §8 '자동 배치 맞물림'.
- **만들기 = 보이는 자리 그대로**: 요청에 시트마다 자리(`manual`)와 그 판의 배치 지문이 실린다. range.jsx 는 다시 배치하지 않고
  `_composedManualRes` 로 받은 자리를 다시 검사(사다리 인치 · 시트 안 · 간격 · 데코 · 이름 크기)한 뒤 그린다. `manual` 이 없는 요청(대화창 실행)은 예전처럼 엔진이 배치한다.

- **왼쪽**: 시트 정보(고객 이름·스티커 이름·주문번호·재질은 `_order.json` 의 `job` 에서 채움, 날짜 = 오늘, 흰 테두리 1mm)와
  사진 카드. 카드 = 썸네일 · 파일명 표시(BIG/MED/SML, 옛 XS~XXL/FAM) · 종류 범위 · 들어갈 시트와 장수.
  `job` 에 주문번호가 없으면 **폴더 이름의 주문번호**(인테이크 `{고객} {EVS-1008}`)로 채우고, 고객 이름도 폴더 이름이면 번호를 뺀다
  (2026-09-16 사용자, `order_from_folder`).
  클릭 = 넣기·빼기, ★ = 메인(첫 시트에서 가장 크게). 파일명 표시가 없는 사진은 **미분류**(1″ 부터 · 최대 크기까지)로 만들고 막지 않는다 —
  0.75″ 로 쓸 얼굴만 카드에서 종류를 '얼굴'로 바꾼다 (2026-12-04 포토샵 종류 버튼 삭제, 고른 종류는 주문마다 저장)
  (`_cutcache/*.evface` 에 자동 판별·확정값이 있으면 미리 골라져 있다). 기본 선택은 앞 6장.
- **크기 직접** (2026-09-16 사용자): 카드의 `최소 ~ 최대`(0.75~2.5″)를 바꾸면 그 사진만 종류 범위 대신 그 범위로 만든다
  (주황 = 직접 정함, ↺ = 되돌리기). 위 `크기 범위` 버튼 = `종류대로`(직접 정한 것 지움) / `모두 ~2.5″`(얼굴 0.75″·나머지 1″ 부터). 바닥보다 작은 크기는 고를 수 없다.
  표시 없는 사진은 크기만 정해도 된다(미분류로 보냄 — 바닥은 1″).
- **이름 스타일** (2026-09-17 사용자): 스티커 이름 아래 버튼 — 버튼마다 그 스타일로 쓴 이름 앞 글자가 보인다.
  **레트로** = 예전 그대로(v1 알파벳, 글자마다 따로 떼는 스티커 · 레트로 데코). **버블** = `알파벳 샘플_6` 글자
  (칼선 = 글자 윤곽, 여백 0 — 2026-09-22) · 데코는 `sticker sample 4` 두들(칼선 = 그림 윤곽, 여백 0 — 2026-09-22 · 글씨 두들은 큰 칸에만).
  **이름은 두 장** (2026-09-23 사용자 "떨어진 글씨가 메인이고, 붙은 글씨는 보조"): 두 스타일 모두 첫 이름(위) = 떨어진 글자
  (레트로 16mm · 버블 12.5mm — 글자 몸통을 맞춘 값, 버블은 옆 장식 없음) + **작은 이름** = 붙인 글자 10mm(이름 전체 칼선 하나, 시트 아래 첫 이름 반대쪽).
  **작은 이름 `넣기 · 빼기`** 버튼(이름 스타일 아래)으로 주문마다 넣고 뺀다 — 새 주문을 열면 다시 넣기. 서버 기능 `smallName` 이라
  **처음 한 번은 보드 앱을 다시 켜야** 버튼이 보인다 (예전 서버면 버튼이 숨고 늘 넣는다). 미리보기 요약 줄에 작은 이름 크기(또는 "작은 이름 뺌")가 나온다.
  두 단어 이름은 두 줄이 한 스티커로 이어진다. 주문에 `Name style` 이 있으면(`job.name_style`) 그 스타일이 먼저 골라지고 안내 문구가 뜬다 (2026-09-19);
  없으면 마지막에 고른 스타일(브라우저 저장)을 쓴다. 규칙은 `tests/README.md` "이름 스타일".
- **Santa Photo 주문** (2026-11-28, `job.xmas`): 스타일대로 연다 — `plain`(캐릭터만) · `merry`(Merry Christmas) = **Composed**
  그대로, `merry` 는 `리본 띠` 를 Merry Christmas 로 켠다(1.5″ 이상 스티커 아래에 리본 — `Everstory_range.jsx` `COMPOSED_RIBBONS`).
  `card`(홀리데이 카드) = 헤더 스크립트 **Christmas** · 디자인 홀리데이 카드 · 이름 = 주문 `Name` · 사진 전부. 직전 주문의 스크립트·리본은
  물려받지 않는다. 사진은 운영자가 포토샵에서 얼굴을 캐릭터 몸에 얹은 합성본 페어다. 칸 정의 = `docs/shopify/xmas_easify.md`.
- **Special Day 주문** (2026-10-13, `job.special_day`): 주문을 열면 헤더 스크립트가 **Special Day**, 디자인이 주문대로
  (사진 스티커 → 팝 사진 · 링 배지 → Ring) 골라지고 문구·이름(사진 스티커) 또는 윗줄·아랫줄(링 배지)과 **1.5″** 가 채워진다.
  고객 사진(1–3장)은 전부 넣는다 (다른 주문은 첫 장만). 프레임 모양·색·팝은 운영자가 사진을 보고 고른다.
  팝 사진 제목은 `제목 윗줄`(검정)·`제목 아랫줄`(포인트 색) 칸 — 주문을 열 때마다 기본 HAPPY / BIRTHDAY 로 채워지고, 쓴 그대로 들어간다
  (한 줄만 쓰면 가운데 · 둘 다 비우면 제목 없이 · 길면 줄어든 크기를 미리보기가 알린다, 2026-10-15).
  디자인 칸 아래 줄에 주문 내용과 주문 메모(`job.notes`, 경고색)가 뜬다. 일반 주문을 열면 스크립트는 그대로 둔다 (운영자 선택).
- **배치 고르기** (2026-09-16 사용자): 오른쪽 칸 `후보` 의 작은 그림 — **스타일**(가운데·양옆·모으기·가장자리·아래쪽)과 고른 스타일의
  **변형**(기본·좌우 바꿈·섞기). 왼쪽 `이름 위치`(자동·왼쪽·가운데·오른쪽). 시트마다 따로 고르고, `모든 시트에` 로 맞출 수 있다.
  스타일 줄은 화면을 먼저 그린 뒤 나눠 계산한다(시트당 20~40ms). 규칙은 `tests/README.md` "배치 선택".
- **가운데 시트 미리보기**: **배치는 range.jsx 엔진을 그대로 돌린 결과**(손으로 고쳤으면 고친 판)라 시트 나눔·크기·자리가 Illustrator 결과와 같다
  (`/composed/engine.js` 가 .jsx 에서 함수·상수를 자동으로 뽑는다 — 엔진 사본이 없다). 이름 글자·데코는 라이브러리 그림
  (`templates/art_preview`, `/api/composed/art`)을 엔진이 정한 자리(`_artLetterBoxes`)에 놓는다 — 그림이 없으면 색 타일·이모지.
  버블 이름의 칼선(분홍)은 SVG 필터로 흉내 낸다 (여백 0 이라 글자 윤곽에 붙어 보인다).
  칼선 캐시(`.evcut`)가 없거나 오래된 사진은 실루엣으로 크기·윤곽을 어림하고(주황 윤곽) 알린다 — Illustrator 가 칼선을 새로 따면
  스티커 수가 조금 다를 수 있다.
- **Illustrator 에서 만들기**: 고른 값을 `$.global.__EVERSTORY_LAUNCH__ = {inputFolder, composed:{…}}` 로 넘기면 range.jsx 가
  **대화창 없이** 만든다 (시트별 `layouts` · 사진별 `sizeRanges` · `nameStyle` 포함). 완료 창에 "주문 보드 미리보기와 같음 (시트 나눔·스티커 수·자리)"
  또는 달라진 점(시트 수·구성·스티커 수·자리 — 자리는 배치 지문 `sig` 로 비교)이 나온다.
- **서버 기능 표시**: `/api/composed/pairs` 가 `features: ["layouts","sizes","nameStyles"]` 와 그림 목록(`art`)을 준다.
  화면은 이 목록에 있는 기능만 보인다 — 화면 파일(html)은 요청마다 새로 읽히지만 `composed_preview.py`·`webui.py` 는
  **앱을 켤 때 한 번** 읽히므로, 앱을 다시 켜기 전의 예전 서버가 배치·크기·이름 스타일 선택을 조용히 버려 미리보기와 다른
  시트가 나오는 일을 막는다. 새 기능을 쓰려면 **주문 보드 앱을 다시 켤 것**.
  막는 조건(버튼이 꺼짐): 사진 0장 · 고객 이름 없음 · 손상된 칼선 캐시 · 날짜 모양 · 칼선 간격 위반 · 1″ 보다 작은 전신·상반신 조각 (표시 없는 사진의 종류 미정은 12-04 부터 막지 않는다).
  같은 내용을 8초 안에 또 누르면 다시 보내지 않는다 (시트 두 벌 방지).
- 쓰는 파일: 썸네일 캐시(`~/Library/Caches/EverstoryBoard/thumbs`, `sips` 로 PSD → PNG, 장당 약 0.02초)뿐. 주문 폴더에는 안 쓴다.
  글자·데코 그림은 저장소 `templates/art_preview/<라이브러리>/<LTR_A|LTR_C_R|DECO_SMILE>.png` 에서 읽는다 (이름 규칙 밖·폴더 밖 링크는 404).
- 앱 창(WKWebView)은 `alert`·새 창을 못 띄우므로 알림은 화면 위 한 줄로만 나온다.
- 앱 창은 진행 중인 화면 이동이 새 이동에 취소되면(-999) 보드 전체를 "연결하지 못했습니다" 화면으로 바꾼다
  (복구 = 앱 다시 켜기). 그래서 `구성`·`← 주문 보드` 는 여러 번 눌러도 한 번만 이동한다 (`leaving` 가드).
- 파일: `composed_preview.py`(백엔드) · `composed_preview.html`(화면) · `webui.py`(경로 연결).

### 사진 인화 (Letter · A4)

툴바 `사진 인화` (2026-12-04). 누끼 없는 **사각 사진**을 사진마다 크기를 정해 Letter(215.9 × 279.4) · A4(210 × 297)에
놓고, Illustrator 가 그 자리 그대로 `.ai` + `.pdf` 를 만든다. **인쇄는 PDF 에서** (사용자 "일러스트에서 배치, pdf 로 export
하고 출력은 pdf 에서"). 주문과 묶이지 않는다 — 주문 폴더에 아무것도 쓰지 않는다.

- **사진 넣기** = `사진 찾기`(서버가 `osascript choose file` 로 Finder 창을 띄운다 — 앱 창은 파일 고르기 창을 못 띄워서) 또는
  Finder 에서 화면으로 **끌어다 놓기**(바이트를 받아 `photoprint/<날짜>/photos/` 에 사본 — 같은 이름·같은 내용이면 하나로).
  JPG · PNG · TIFF · PSD 는 그대로, **HEIC 는 JPG 사본**으로 바꿔 쓴다(Illustrator 가 HEIC 를 놓다가 멈춘다).
- **크기** = 줄마다 `Everstory_photoprint.jsx` 의 `PHOTO_PRESETS` 그대로(증명사진 3 × 4cm … 4 × 6″(기본) · 5 × 7″ · 직접 입력).
  같은 사진을 다른 크기로 = `다른 크기`. 줄 크기를 바꾸면 그 줄 칸이 다 바뀐다.
- **놓기** = 넣으면 지금 장의 빈 자리에 사진 방향대로(가로 사진 → 눕힌 칸) 한 장, 자리가 없으면 돌려서, 그래도 없으면 새 장.
  `자동 배치` = .jsx 엔진(`_packAll` + `_pageOffset`)을 브라우저에서 그대로 돌린 결과(장수 · 빈 곳 채우기 반영).
- **끌기** = 칸을 마우스로 옮긴다. 이웃 칸 + 간격 · 여백 선에 붙는다(Alt 누르면 안 붙음). 왼쪽 줄 썸네일을 용지로 끌어도 놓인다.
  칸을 누르면 `90° 돌리기 · 한 장 더 · 다른 장으로 · 빼기`. 키보드 ⌫ · R · D · 화살표(0.5mm, ⇧ 5mm) · ⌘Z.
- **검사** = 겹침 · 용지 밖 · 사진 파일 없음 → 빨간 표시 + `Illustrator 에서 만들기` 막음. 여백 안쪽 · 200 ppi 미만 · 재단기로
  끝까지 못 자르는 배치는 알림만.
- **설정** = 용지 · 방향 · 여백(5) · 간격(3) · 꽉 채우기/전체 보이기 · 블리드(1 — 칸 사이가 좁으면 보드가 간격의 절반까지 줄인다) ·
  자르기 표시(재단 표시 · CutContour 칼선 · 없음) · 빈 곳 채우기. 화면 상태는 브라우저 저장소(`everstory.photoprint.v1`)에 남아
  보드를 다시 열어도 이어진다.
- **만들기** = `$.global.__EVERSTORY_LAUNCH__ = {photoprint: 1, …, rows, pages, out}` → `Everstory_photoprint.jsx` 가 대화창 없이
  받은 자리 그대로 그린다(배치 계산·가운데 옮기기 안 함) → `photoprint/<날짜>/PHOTOPRINT_HHMMSS.ai` 저장(칼선 켬, 사진은 링크) →
  칼선(KissCut) 끄고 같은 이름 `.pdf`([Illustrator Default]) → **자기가 만든 문서만** 닫는다(열려 있던 다른 문서는 안 건드림) →
  보드가 PDF 를 연다. `만든 것` 목록에서 PDF · .ai · 폴더를 다시 연다(14일 · 12개).
- **사진은 링크** — `photoprint/<날짜>/photos/` 나 고른 원본을 옮기면 .ai 링크가 끊긴다. PDF 는 사진을 품고 있어 상관없다.
- 쓰는 곳: `photoprint/`(저장소 안, **gitignore** — 고객 사진) · 썸네일 캐시 `~/Library/Caches/EverstoryBoard/photoprint`.
- 크기: Illustrator 2026(30.8.2) 실측 — 사진 6장 Letter 2장 = `.ai` 약 1MB · PDF 약 105MB(사진 원본 해상도 그대로 들어간다).
- 파일: `photoprint_board.py`(백엔드) · `photoprint.html`(화면) · `webui.py`(경로 연결) · `../../Everstory_photoprint.jsx`.

같이 뜨는 **터미널 창이 서버다. 닫으면 화면도 멈춘다.** 끝내려면 그 창을 닫거나 `Ctrl+C`.

### 왜 웹인가 (tkinter 를 버린 이유)

이 맥은 **macOS 26.5.2 인데 시스템 Tk 는 8.5.9(2010년)** 다. 이 조합에서 tkinter 창은
**제목만 뜨고 내용이 하얗게 비어 나온다** — 예외도, 오류 메시지도 없다. 다른 파이썬이 없어
Tk 8.6 을 쓸 방법이 없고, 새 파이썬 설치는 의존성 추가라 피했다.
`http.server` 는 표준 라이브러리이고 렌더링은 브라우저가 하므로 이 문제가 없다.
**tkinter 로 되돌리지 말 것.**

`.app` 번들도 시도했다가 버렸다 — 위 Tk 문제에 더해 **TCC** 에 막힌다. 직접 만든 `.app` 은
Desktop 안의 파일을 못 읽고, 프롬프트도 안 뜨고 조용히 죽는다
(`[Errno 1] Operation not permitted`). ad-hoc 서명을 붙여도 마찬가지고,
정공법은 Full Disk Access 수동 추가다. `.command` 는 Terminal 이 책임 프로세스라
그 권한을 상속받으므로 이 문제가 없다 — 그래서 `.command` 를 쓴다.

### 구조

`webui.py` 는 `intake.py` 를 **모듈로 불러** 그대로 쓴다 — 로직 사본이 없으므로 CLI 와 화면이
갈라질 수 없다. 인증도 같은 키체인 항목을 읽는다. 서버는 **127.0.0.1 에만 바인딩**하고
매 실행 임의 포트 + 임의 토큰을 쓴다 (토큰 없는 요청은 403). 다른 로컬 페이지가 두드릴 수 없다.

## 쓰는 법 (터미널)

```bash
python3 intake.py --check              # 토큰·도메인·API 버전·스코프 확인
python3 intake.py --list               # 최근 20건의 아카이브 여부 + 진행(누끼·시트)
python3 intake.py --order EVS-1008     # 단건 인테이크
python3 intake.py --all-new            # 매니페스트 없는 주문 전부
python3 intake.py --all-new --dry-run  # 위를 계획만
python3 intake.py --labels             # 배송지 → 주소 라벨 텍스트 (전부)
python3 intake.py --labels EVS-1007,EVS-1006   # 인쇄할 순서대로만
```

| 옵션 | 뜻 |
|---|---|
| `--check` | 토큰·도메인·API 버전·**부여된 스코프**를 확인만. 주문 조회 안 함 |
| `--backfill-job` | 이미 받아둔 `_order.json` 전부에 `job` 블록을 채운다. **토큰·네트워크 불필요** |
| `--list [N]` | 최근 N건(기본 20)의 아카이브 여부 + 진행(누끼·시트). 다운로드 안 함 |
| `--labels [ORDERS]` | 배송지를 주소 라벨 텍스트로 뽑는다. 주문번호를 쉼표로 나열하면 **그 순서대로**, 생략하면 전부. **토큰·네트워크 불필요** |
| `--labels-out PATH` | `--labels` 출력 경로. 기본 `projects/_labels.txt` (개인정보라 `.gitignore` 안쪽) |
| `--order NAME` | 주문번호로 Admin API 에서 가져와 인테이크 |
| `--all-new` | 매니페스트가 없는 주문을 전부 인테이크 |
| `--order-json PATH` | 주문 JSON 파일에서 읽음 (**토큰 불필요** — 폴백 경로) |
| `--folder` | 프로젝트 폴더명 직접 지정. 기본 `{고객명} {주문번호}`. 단건에서만 |
| `--projects-dir` | `projects/` 경로. 기본 = 이 스크립트 기준 상대경로 |
| `--dry-run` | 다운로드 없이 파일명·용량·만료일만 출력 |
| `--force` | 이미 받은 파일도 다시 받음 |
| `--shop` / `--api-version` | 기본 `q3gj59-am.myshopify.com` / `2026-07`. env `SHOPIFY_SHOP`·`SHOPIFY_API_VERSION` 로도 지정 |
| `--scan N` | `--all-new` 이 훑을 최근 주문 수 (기본 50) |

`--dry-run` 없이 두 번 돌려도 안전하다 — 같은 순번 파일이 이미 있으면 건너뛴다.

### 아카이브 상태 3단계 (`--list`)

| 표시 | 뜻 |
|---|---|
| ✅ | 사진 전부 확보 |
| ⚠ N장 유실 | 받기 전에 CDN 에서 만료됨. **재시도해도 안 된다** — 매니페스트에 URL·오류만 기록 |
| ❌ 미아카이브 | 아직 안 받음 → `--all-new` |

유실을 ❌ 와 구분하는 이유: 해결 불가능한 ❌ 가 목록에 상주하면 **진짜 놓친 주문이 잡음에 묻힌다.**
같은 이유로 사진이 0장인 주문(전부 유실)은 진행 열에서 `—` 로 두고 "누끼 대기" 로 세지 않는다.
못 받은 사진도 매니페스트에 `"unavailable": true` 로 남겨서 "이 URL 에 사진이 있었고
받기 전에 사라졌다"는 사실을 보존한다.

## 셋업 — Dev Dashboard 앱 (2026-01-01 이후 방식)

> **2026-01-01 부터 Shopify 어드민에서 커스텀 앱을 만들 수 없다.** Dev Dashboard 로 만들고,
> 영구 `shpat_` 토큰 대신 **Client ID/Secret 으로 24시간짜리 토큰을 교환**한다.
> ([changelog](https://changelog.shopify.com/posts/legacy-custom-apps-can-t-be-created-after-january-1-2026))

**전제:** 공식 요구사항이 **최신 Chrome 또는 Firefox** 다. Dev Dashboard 는 개발자 도구라
모바일 브라우저는 지원 대상이 아니다.

**1. 앱 만들기**
**https://dev.shopify.com/dashboard/** (어드민 → Settings → Apps → Develop apps →
**Build apps in Dev Dashboard** 로도 감)
→ 좌측 **Apps** → 우상단 **Create app** → **Start from Dev Dashboard**
→ 이름(`Everstory Order Intake`) → **Create**

**2. 버전 만들고 스코프 지정 + Release**
앱의 **Versions** 탭에서 App URL(비임베디드면 기본값 `https://shopify.dev/apps/default-app-home`),
Webhooks API version(최신), **Access scopes** 를 채우고 **Release** 를 누른다.
**Release 안 하면 설치가 안 된다** — 버전이 릴리스돼야 설치 가능.

| 스코프 | 왜 |
|---|---|
| `read_orders` | 주문·line item property (사진 URL) |
| `read_customers` | `customer { firstName lastName }` — 폴더명에 쓴다 |
| — | 배송지(`shippingAddress`)는 `read_orders` 로 같이 온다. 추가 스코프 없음 |
| `read_all_orders` | **없으면 최근 60일 주문만 조회된다** (오류 없이 조용히) |

**3. 스토어에 설치**
앱의 좌측 **Home** → 아래로 스크롤 → **Install app** → 스토어 선택 → **Install**

**4. Client ID / Secret 을 키체인에**
앱 → **Settings** → **Credentials** 에서 **Client ID** 와 **Client secret** 을 복사해 각각 넣는다.
(옛 `shpat_` 과 달리 **나중에 다시 볼 수 있고**, 필요하면 **Rotate** 로 재발급도 된다 —
한 번에 다 끝낼 필요 없다.)
(실행하면 값을 대화형으로 물어본다 — 셸 히스토리·파일에 안 남는다):

```bash
security add-generic-password -s 'everstory-shopify-client-id' -a "$USER" -w
security add-generic-password -s 'everstory-shopify-client-secret' -a "$USER" -w
```

환경변수 `SHOPIFY_CLIENT_ID` / `SHOPIFY_CLIENT_SECRET` 도 지원하지만 키체인이 낫다.

**5. 확인**

```bash
python3 intake.py --check
```

부여된 스코프를 실제로 읽어서 빠진 걸 알려준다. 비밀값은 어떤 경로로도 출력하지 않는다.

### 인증 동작

매 실행마다 `POST https://{shop}/admin/oauth/access_token` 으로
`grant_type=client_credentials` 교환 → **24시간짜리** access token 을 받아 그 실행에만 쓴다.
토큰을 디스크에 캐시하지 않으므로 갱신 작업도, 유출될 영구 토큰도 없다.

⚠ **client credentials 는 앱과 스토어가 같은 Shopify organization 일 때만 동작한다.**

**legacy 폴백:** 2026-01-01 이전에 어드민에서 만든 커스텀 앱의 정적 `shpat_` 토큰이 있다면
`security add-generic-password -s 'everstory-shopify-admin' -a "$USER" -w` 로 넣어도 된다.
Client ID/Secret 이 있으면 그쪽이 우선한다.

**어느 것도 스크립트나 리포에 하드코딩하지 말 것.**

## 주문 JSON 폴백 (토큰 없이)

토큰 셋업 전이거나 API 가 막혔을 때 쓴다. Claude 가 Shopify MCP 로 뽑아준 JSON 을 그대로 먹인다:

```bash
python3 intake.py --order-json order.json
```

`{"data":{"order":{…}}}` / `{"data":{"orders":{"nodes":[…]}}}` / bare order 셋 다 받는다.

## 산출물

```
projects/{고객명 주문번호}/
├── 01_original/
│   ├── 01_BIG_IMG_6425.jpg      ← {NN}_{버킷}_{원본명}.{실제확장자}
│   ├── 05_MED_IMG_6843.jpg
│   └── 09_SML_IMG_6807.jpg
├── 02_cutout/                   ← 빈 폴더로 미리 만들어둠 (Phase A 산출지)
├── 03_output/                   ← 빈 폴더로 미리 만들어둠 (Phase B 산출지)
└── _order.json                  ← 매니페스트
```

`_order.json` 은 주문번호·고객·이메일·상품/SKU·비사진 옵션(`Name`,
`Photos to include`, `Special instructions` …)·사진별 원본 URL/sha256/용량/포맷/
다운로드 시각을 담는다. 원본 URL 이 만료된 뒤에도 추적이 가능한 유일한 기록이다.

### `job` — 제작 잡티켓

```json
"job": { "order":"EVS-1007", "customer":"Naekyung Seong", "product":"Package Full",
         "material":"White Matte", "mode":"package", "size_mm":null, "sheets":2,
         "quantity":1, "photos":14, "sticker_name":"", "name_style":"", "extra_sheets":0,
         "special_day":null, "notes":[] }
```

재질·사이즈는 SKU 문자열 안에 인코딩돼 있다 (`EVS-PACKAGE-FULL-WM`). 그대로 두면 **읽는
쪽마다 SKU 해석기를 한 벌씩** 갖게 되고 (일러스트·포토샵·CLI), 규칙이 바뀔 때 하나만
빠뜨려도 **틀린 재질로 인쇄된다.** 그래서 해석은 인테이크에서 한 번만 하고 결과를 박아둔다.

- `mode` = `single` (그때만 `size_mm`) · `package` (그때만 `sheets`) · `all`(Mixed → 전 사이즈) ·
  `pack` (그때 `pack`·`photos_ordered`·`sheets` — `EVS-NAME-5-WM` = Name & Photo Sticker Sheet, 사진 5 · 1시트) ·
  `special_day` (`EVS-SDAY-{PHOTO|RING|STRIPE}-WM` = Special Day Sticker Sheet — `size_mm` 38.1 · `sheets` 1, 사이즈는 상품이 고정)
- `xmas` (2026-11-28) = Santa Photo 주문만 `{style}` (`EVS-XMAS-{PLAIN|MERRY|CARD}-WM` — `mode` `xmas` · `sheets` 1 · `size_mm` 없음), 그 외 `null`.
  이름 `Name` 은 `CARD` 에서만 받는다 — 다른 스타일에 따라오면 비우고 노트. 10자 초과·사진 1–4장 밖은 노트만. line item 마다 스타일이 다르면 `style` = `null` + 노트.
- `special_day` (2026-10-13) = Special Day 주문만 `{design, message, top_line, bottom_line}`, 그 외 `null`. `design` = SKU 가운데
  `PHOTO`(사진 스티커 = Everstory_birthday.jsx POP) · `RING`(링 배지 = Everstory_ring.jsx) · `STRIPE`(스트라이프 배지 = Everstory_ring.jsx STRIPE 레이아웃, 윗줄만 — 아랫줄이 따라오면 비우고 노트, 2026-10-15). 글자 = Easify 칸 `Message` · `Top line` ·
  `Bottom line` (이름 `Name` 은 다른 상품처럼 `sticker_name`, 칸 정의 = `docs/shopify/special_day_easify.md`). 다른 디자인의 칸 값이
  따라오면 비우고 노트, 필수 칸(문구·윗줄)이 비거나 Easify 상한(문구 24 · 이름 10 · 윗줄 23 · 아랫줄 15)을 넘거나 사진이 1–3장이
  아니면 노트만 — 값은 그대로. line item 마다 디자인이 다르면 `design` = `null` + 노트. 구성 보드가 이 값으로 Special Day 를 채운다 (위 "구성").
- `sticker_name` = 옵션 `Name`. `name_style` = 옵션 `Name style` (Retro / Bubble → `retro` / `bubble`, range.jsx
  `COMPOSED_NAME_STYLES` 키). 모르는 값이면 비우고 `notes` 에 남긴다 — 구성 보드가 이 값으로 이름 스타일을 미리 고른다 (2026-09-19).
- `extra_sheets` = 옵션 `Extra sheets` (같은 시트 추가 인쇄, +$7/장 — `No extra print` → 0 · `Add 2 extra print` → 2, 라벨을
  `2 extra sheets` 로 바꿔도 숫자로 읽는다). **같은 시트 인쇄 장수 = 수량 × (1 + extra_sheets)** (`print_count`) — 콘솔 한 줄과
  구성 보드 요약 줄(`같은 시트 N장 인쇄`)·경고에 뜬다. 시트(.ai)는 한 번 만들고 인쇄 장수만 맞춘다. line item 마다 다르면
  `null` + `notes` (2026-09-25 — 전에는 옵션 원문 한 줄에만 있어서 놓치기 쉬웠다).
- **한 값으로 안 좁혀지면 채우지 않고 `notes` 에 이유를 남긴다.** line item 이 여럿이고
  재질이 엇갈리면 임의로 하나를 고르는 순간 절반이 틀린 재질로 나간다.
- 일러스트(`Everstory_mixed.jsx`)는 `job` 이 있으면 그대로 쓰고, 없으면(구 매니페스트)
  SKU 를 직접 해석한다. 두 경로가 같은 값을 내는지는 `tests/ordertest.js` 가 **python
  `build_job` 을 실제로 호출해 교차 검증**한다.
- 이미 받아둔 주문은 `--backfill-job` 으로 채운다 (매니페스트 안의 값만 쓰므로 토큰 불필요).

### `shipping` — 배송지

```json
"shipping": { "name":"Neuri Park", "address1":"53 Angus Dr", "address2":null,
              "city":"North York", "provinceCode":"ON", "zip":"M2J 2W9",
              "countryCodeV2":"CA", "phone":null, "company":null }
```

`read_orders` 스코프로 같이 온다 (추가 스코프 없음). **개인정보이므로 `.gitignore` 에
`**/_order.json` 으로 못 박아 뒀다.**

**받는 사람이 주문자와 다르면 선물이다** — 실제로 `EVS-1007` 이 그렇다 (주문 Naekyung Seong /
배송 Neuri Park). 인테이크가 콘솔에 `⚠ 주문자와 다름 (선물)` 로 알리고, 일러스트 다이얼로그도
경고를 띄운다. **헤더에 누구 이름을 넣을지는 자동으로 정하지 않는다** — 운영자가 고를 일이다.

`--backfill-job` 은 배송지를 못 채운다 (구 매니페스트에 없던 값이라 API 를 다시 불러야 한다).

### `--labels` — 주소 라벨 텍스트

`shipping` 을 `Everstory_address_labels.jsx` 가 읽는 형식으로 뽑는다. 빈 줄로 구분된
블록 하나가 라벨 한 장, `#` 줄은 주석이다.

```
# EVS-1007
Naekyung Seong
123 Main St W
Unit 4
Toronto ON  M5V 2T6
```

- **캐나다 국내 우편에는 국가명 줄을 넣지 않는다** (Canada Post 권고 — 넣으면 국제 우편으로
  오분류될 수 있다). 국가코드가 `CA` 가 아닐 때만 마지막 줄에 붙는다.
- 우편번호·주(province)는 대문자로 정규화한다. 이름·거리는 원래 대소문자를 지킨다 —
  전부 대문자는 OCR 용 관행이라 수제 브랜드 라벨에는 과하다.
- **주문번호를 나열한 순서가 곧 칸 순서다.** 폴더 정렬로 바꾸지 않는다.
- 배송지가 없거나 거리 주소(`address1`)가 비면 **조용히 빼지 않고 이유를 찍는다.**
  주소 없는 라벨이 인쇄되면 소포가 안 간다.
- 산출 파일은 고객 주소다 — `.gitignore` 에 `**/_labels.txt` 로 못 박아 뒀다.

인쇄 방식(칼선 선 일괄 · 인쇄 후 분할)과 그 위험·완화책은 `../../CLAUDE.md` Phase C 참조.

## 리네임 규칙과 그 이유

`{NN}_{TOKEN}_{원본명}.{ext}`

**토큰은 상품 유형에 따라 두 종류다. 둘 다 주문 데이터에서 나온다.**

| 상품 | 사이즈가 어디에 | 토큰 |
|---|---|---|
| Package Full / Mini | 속성 키 `Big/Medium/Small print` | `BIG` `MED` `SML` |
| Face / Full Body / Shape | **SKU** (`EVS-FACE-19-WM` → 19mm) | `XS` `S` `M` `L` `XL` `XXL` |
| 위 상품의 `Mixed` 옵션 | — (전 사이즈 모드로 제작) | 없음 |
| Special Day (`EVS-SDAY-…`) | 상품이 1.5″ 로 고정 (사진마다 다르지 않다) | 없음 |
| SKU 없는 초기 주문 | 옵션 라벨 `Photos to include (19mm)` | 위와 동일 |

SKU 사이즈 코드 ↔ 티어: `19`→XS(0.75") · `25`→S(1") · `32`→M(1.25") · `38`→L(1.5") · `51`→XL(2") · `64`→XXL(2.5") · `MIX`→토큰 없음.

우선순위는 **버킷 → SKU → 옵션 라벨**. 어느 것도 없으면 토큰 없이 두고 **추측하지 않는다**.

- **버킷이 파일명에 있다** — `Big print` / `Medium print` / `Small print` 속성 키에서
  온다. 지금은 이 정보가 포토샵 단계에서 버려지고 운영자가 티어 버튼으로
  손수 재발명하고 있다. 파일명에 박아두면 안 잃는다.
- **버킷 순으로 정렬된다** — BIG 먼저, 그 다음 MED, SML. 같은 티어를 몰아서
  처리하게 되니 버튼 오클릭이 준다.
- **원본 파일명을 남긴다** — 고객이 "세 번째 사진 잘못 보냈어요" 할 때 대조용.
- **주문 메타는 파일명이 아니라 매니페스트로** — Easify 기본 이름
  (`EVS-1007 Package Full 48719608938752 Big print 8aeade09-…-IMG_6425.jpeg`, 90자)
  대비 훨씬 짧으면서 추적성은 더 좋다.

단일 사이즈 SKU(Face Sticker 등)는 버킷이 없어 `01_IMG_1242.jpg` 가 된다.

## 실데이터에서 밟은 함정 (되돌리지 말 것)

1. **`_` 접두 속성을 전부 거르면 안 된다.** 초기 주문(`#1001`~`#1004`)은 사진 키가
   `_Photos` 다. `_tpo_add_by` 만 콕 집어 제외한다 (`JUNK_KEYS`).
2. **키 모양이 SKU 마다 다르다.** Package Full = `Big print-N`,
   Face Sticker = `Photos-N`. `KEY_TO_BUCKET` 에 없는 사진 키는 조용히 추측하지 않고
   버킷 없이 받은 뒤 리포트에 올린다.
3. **URL 확장자를 믿으면 안 된다.** 매직바이트로 실제 포맷을 판정해서 저장한다.
   HEIC 면 변환하지 않고 **경고만** 한다 (CLAUDE.md 의 "방어 코드 추가 금지").
4. **URL 형식이 두 가지다.** 신 `uploads/{uuid}-{name}`, 구 `uploads/YYYYMM/{epoch_ms}-{name}`.
   둘 다 접두를 벗겨야 사람이 읽을 이름이 나온다. 퍼센트 인코딩도 푼다.

### 진행 열이 안 보여주는 것

**NAME 수동 권고(D-11 미결정):** 후보 5–7장 중 최종 5장을 먼저 고르고 그 사진만 누끼한다. 현재 진행 열은 원본 수를 분모로 쓰므로 `5/7`로 남을 수 있다. 시트 존재만으로 완료를 판단하지 말고 최종 5디자인·이름/스타일·A5 1장·주문 수량/Extra sheets를 대조한다. 저장 순번(`max+1`)은 원본 번호와 다를 수 있다. 진행률 정책을 바꾼 것은 아니다([컷오버 런북](../../docs/business/cutover_runbook.md) §12).

**인쇄·발송(Phase C)은 디스크에 흔적이 남지 않는다.** 시트 `.ai` 가 나온 뒤 실제로 뽑았는지,
컷했는지, 보냈는지는 어디에도 기록이 없고 **추측해서 채우지 않는다.** 진행 열의 마지막
칸이 `시트` 인 이유다. 이걸 표시하려면 손으로 상태를 남기는 단계가 새로 필요한데,
손으로 갱신하는 상태는 반드시 실제와 어긋난다 — 지금은 그 대가를 치르지 않기로 했다.

## 검증

```bash
python3 progress_test.py     # 진행 표시 + 합치기 버튼이 여는 파일 (임시 폴더에 실파일 생성, 네트워크 없음)
python3 job_test.py          # job 백필 왕복 + 배송지 추출 + Special Day SKU·문구 칸 → job.special_day
node composed_ui_test.js     # 구성 화면 동작 (실제 HTML 함수 · 합성 DOM) — NAME 계약 · 작은 이름 · Special Day 주문 자동 선택·채우기
python3 label_test.py        # 주소 라벨 — 빈 필드 조합·국내/국제·선택 순서
python3 photoprint_board_test.py   # 사진 인화 백엔드 — 사진 정보·썸네일(EXIF 방향)·HEIC→JPG·찾기(가짜 osascript)·끌어다 놓기 저장·만들기 값 검사·만든 것 목록·HTTP(--dry-launch)
node photoprint_ui_test.js   # 사진 인화 화면 — 자리 찾기·겹침/용지 밖 검사·붙이기·돌리기·자동 배치 = 엔진·만들기 요청·되돌리기·.jsx _optsFromLaunch
python3 composed_preview_test.py   # 구성 미리보기 — 엔진 추출(node 교차 실행 · 배치 선택/크기 직접/버블 이름 포함)·이름 스타일 키·글자/데코 그림 목록과 경로·경로 조작 차단·캐시·폴더 이름 주문번호·만들기 요청(배치·크기·이름 스타일 검사)·HTTP·스크립트 드롭다운(Christmas·Special Day — Ring 은 Special Day 디자인 목록 맨 끝(10-13) · Label 뺌·Ring 테마 하나·Ring 1.75″·글자 효과 기본 레트로·캘리그래피 뺌)·빈 연결이 있어도 바로 응답(서버 스레드)·Christmas(하트·MERRY·오벌·사진 카드 A·C·D 선택지·그리기 값·MERRY 표 = 빌드 그림 실측·만들기 값·아래 문구 검사·서체·MERRY 그림 API)·Special Day(하트 사진·원 사진·팝 사진 선택지·그리기 값·서체 순서·만들기 값·문구·이름·작은 글씨·팝 옵션 키 검사·팝 제목 두 줄·API)
```

`composed_preview_test.py` 는 임시 폴더에 합성 PNG와 정상 비압축 RGB PSD를 직접 만들고, 127.0.0.1 임시 서버로 라우트까지 돈다.
PSD 생성은 `sips` 인코더에 의존하지 않는다. 썸네일은 운영 함수의 실제 PSD→PNG 변환을 검사하며,
변환 실패는 FAIL로 남기고 후반 검사도 계속한다. `sips`가 없으면 해당 검사 묶음을 건너뛴 것으로 따로 표시한다.
직접 호출과 HTTP 핸들러의 캐시는 모두 임시 폴더를 사용하고, 종료 시 서버와 임시 파일을 정리한다.
Illustrator 는 부르지 않는다 (`launch_illustrator` 를 바꿔 끼움). node 가 있으면 브라우저용 엔진과
`tests/extract_all.js` 추출본이 **같은 배치**를 내는지 실제로 돌려 비교한다.

개발용 서버 옵션 (기본 실행은 옵션 없이 그대로):

```bash
python3 webui.py --port 8790 --token dev --no-browser --no-refresh --projects /tmp/test-projects
```

`--no-refresh` 는 Shopify 조회를 건너뛰고, `--projects` 는 주문 폴더 위치를 바꾼다 (만들기 테스트가 실제 주문 폴더에 쓰지 않게).

`label_test.py` 는 Shopify 배송지에서 자주 비는 필드(`company`·`address2`·`provinceCode`·
`zip`)의 조합을 고정한다. python 이 쓴 파일을 `.jsx` 파서가 그대로 읽는지는
`tests/labeltest.js` 가 **양쪽을 실제로 실행해** 교차검증한다 (`ordertest.js` 와 같은 방식).

`progress_test.py` 는 `project_progress` / `fill_progress` / `summary_note` 를 실제 파일로
검증한다 — 페어 한쪽만 있는 경우, 한글 파일명(NFD), 사진 아닌 파일, 사진 0장 주문 등
**폴더 규약이 어긋나면 보드가 조용히 거짓말하는** 경계들이다.

`intake.py` 의 순수 함수(`original_basename` / `split_key` / `sniff_format`)는
실주문 URL 5종·키 5종·매직바이트 5종으로 확인했다. 네트워크 없이 재현 가능하다.
