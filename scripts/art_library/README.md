# 이름 스타일 라이브러리 (2026-09-17)

| 도구 | 하는 일 |
|---|---|
| `build_bubble_style.jsx` | **버블** 스타일 아트 두 개를 원본 .ai 에서 다시 만든다 (아래) |
| `build_retro_bubbles.jsx` | **레트로** 데코 라이브러리(`deco_art_v1.ai`)에 말풍선 6종을 그린다 ([아래](#레트로-말풍선-build_retro_bubblesjsx)) |
| `build_xmas_merry.jsx` | **크리스마스 2번 MERRY** 의 고정 그림(레터링·리본·크림·흰 테두리·칼선)을 만든다 ([아래](#크리스마스-merry-build_xmas_merryjsx)) |
| `build_xmas_typo.jsx` | **크리스마스 7~9 큰 글자 MERRY CHRISTMAS** 의 글자 그림을 사용자 SVG 에서 뽑는다 ([아래](#크리스마스-큰-글자-build_xmas_typojsx)) |
| `build_xmas_santa.jsx` | **크리스마스 10 산타** 의 몸·모자 그림과 합친 윤곽을 사용자 SVG 두 장에서 만든다 ([아래](#크리스마스-산타-build_xmas_santajsx)) |
| `build_xmas_scene.jsx` | **크리스마스 11 장면** 의 글자·그림 두 층을 사용자 SVG 에서 뽑는다 ([아래](#크리스마스-장면-build_xmas_scenejsx)) |
| `build_xmas_wreath.jsx` | **크리스마스 12 리스** 의 리스·리본·글자 그림을 사용자 SVG 에서 뽑고 MERRY 를 빨강으로 칠한다 ([아래](#크리스마스-리스-build_xmas_wreathjsx)) |
| `build_xmas_holiday.jsx` | **크리스마스 13 홀리데이 카드** 의 산타 몸(11-21 부터 시트에 안 그린다 — 포토샵에서 합친 사진에 들어 있다) · 글자·반짝 선(사진 앞) · "With love," 를 사용자 SVG 에서 뽑는다 — 예시 이름은 뺀다 ([아래](#크리스마스-홀리데이-카드-build_xmas_holidayjsx)) |

## 버블 (`build_bubble_style.jsx`)

주문 보드 `구성` 화면의 **이름 스타일 → 버블**이 쓰는 아트 두 개를 원본 .ai 에서 다시 만든다.

| 원본 (`../shopify_assets/assets/`) | 결과 (`templates/`) | 내용 |
|---|---|---|
| `알파벳 샘플_6.ai` | `alphabet_art_v2.ai` | 그룹 `LTR A` ~ `LTR Z` + 색 그룹 `LTR A PINK` … 69개 |
| `sticker sample 4.ai` | `deco_art_v2.ai` | 그룹 `DECO SMILE` … 27종 |
| (둘 다) | `art_preview/alphabet_art_v2/*.png` · `art_preview/deco_art_v2/*.png` | 주문 보드 미리보기 그림 |

원본을 고쳤으면 **먼저 원본을 저장하고** Illustrator → File → Scripts → Other Script → `build_bubble_style.jsx`
(도구는 디스크에 저장된 원본 파일을 읽는다 — 열려 있는 문서의 저장 안 한 수정은 안 들어간다).
원본은 작업 폴더(임시)에 사본으로만 열고 저장하지 않는다. 다 만들면 요약 창이 뜨고 **"예"를 눌러야** `templates` 에 덮어쓴다.
원본이 기본 위치에 없으면 파일 고르기 창이 뜬다. 1분 남짓 (2026-09-17 실측: 색 그룹 전 64초 · 색 그룹 포함 77초, 그림 133장).

## 끝나고 할 일

- 요약에 **"⚠ 색 표가 range.jsx 와 다름"** 이 나오면 작업 폴더의 `LETTER_ART_PAINTS_V2.txt` 로 `Everstory_range.jsx` 의
  `LETTER_ART_PAINTS_V2` 표를 바꾸고 아래 테스트를 돌린다 (원본에서 글자 바탕 색이나 장식 색을 바꾸면 생긴다).
- 요약에 **"⚠ 말풍선 비율표가 range.jsx 와 다름"** 이 나오면 작업 폴더의 `DECO_BUBBLE_ASPECT_V2.txt` 로
  `DECO_BUBBLE_ASPECT_V2` 표를 바꾸고 테스트를 돌린다 (원본에서 글씨 두들 모양을 바꾸면 생긴다 — 시트의 말풍선 칸이 이 비율이다).
- 요약에 **"⚠ 치수표가 range.jsx 와 다름"** 이 나오면 작업 폴더의 `LETTER_ART_METRICS_V2.txt` 로
  `Everstory_range.jsx` 의 `LETTER_ART_METRICS_V2` 표를 바꾸고 테스트를 돌린다 (반올림 0.0001 차이는 같은 것으로 본다):
  ```
  node tests/range_composed_test.js
  cd scripts/order_intake && python3 composed_preview_test.py
  ```
  표가 틀리면 미리보기와 Illustrator 가 같은 틀 크기를 쓰긴 하지만, 글자 크기·바닥선이 그림과 어긋난다.
- 주문 보드는 **새로고침**하면 새 그림을 쓴다 (그림 주소에 파일 시각이 붙는다).
- 2026-09-17 사용자가 **`CLOUD`(작은 데코) · `FOREVER`(말풍선)** 를 목록에서 뺐다 — 작게 놓으면 뭔지 안 읽힌다. 그림은 라이브러리에 그대로 있다
  (`DECO_BUBBLE_ASPECT_V2` 에도 FOREVER 비율이 남아 있다 — 이 표는 도구가 재는 표라 목록과 별개다).
- 두들을 더하거나 빼서 데코로 쓰고 싶으면 `Everstory_range.jsx` 의 `DECO_ORDER_V2`(작은 데코 순서) ·
  `DECO_BUBBLES_V2`(글씨 말풍선 — 시트당 2개까지 22mm 자리, 이 도구의 `BUBBLES` 도 같이)를 고친다.
  테스트가 순서의 모든 이름에 그림이 있는지 확인한다.

## 만드는 규칙 (range.jsx 가 기대하는 모양)

- **글자 그룹** = 몸통 `BODY`(검정 테두리 컴파운드 — 색 12,12,12 · 넓이 4000 이상인 것 26개를 위→아래, 왼→오른 순으로 A~Z)
  + 안쪽 장식 + 바탕 `FACE` + `FILL`(흰 채우기) + 맨 아래 `SIL`(조각 전체의 합집합 바깥 윤곽, 흰색).
  `SIL` 은 range.jsx 가 이름 칼선을 만들 때 합치는 도형이다 (`_drawNameHalo` — 2026-09-22 부터 부풀리지 않는다, 칼선 = 글자 윤곽).
- **바탕 `FACE`와 색 그룹** (2026-09-17 — 이름 글자 색 돌리기): 바탕 = 팔레트(`PAINTS` — 흰 244 · 분홍 250,174,176 ·
  노랑 251,213,63 · 하늘 176,205,235, 원본 알파벳의 바탕 색 그대로) 중 흰색이 아닌 색 조각의 넓이 합이 `FILL` 의 20% 이상인 색의
  조각 전부(N 은 하늘 줄무늬 6조각), 없으면 가장 넓은 흰 조각 하나. 나머지 팔레트 색 조각(옆 장식 묶음 안 포함)은 **장식** —
  그 색은 그 글자에 안 쓴다 (A 노란 하트 → 노랑 없음 · O·Q 흰 속구멍 → 흰색 없음 · R 의 흰 속구멍은 바탕과 같은 색이라 그대로).
  글자마다 쓸 수 있는 색(첫 색 = 원래 색)으로 **색 그룹** `LTR A PINK` 을 복제해 `FACE` 만 칠한다 → 26자 + 69개.
  바탕 색이 팔레트에 없으면(원본에서 새 색을 칠함) 멈추고 알린다 — 그 색을 `PAINTS` 에 더하고 range.jsx 돌림 순서도 확인한다.
- **옆 장식**: 몸통 경계 밖으로 조금이라도 나간 조각은 `SIDE L` / `SIDE R` 묶음(좌우 = 조각 중심)으로 따로 둔다 — 지금은
  V 왼쪽 선 · C 오른쪽 선 · Z 별과 선. range.jsx 는 이름 줄의 **맨 앞 글자만 L, 맨 끝 글자만 R** 을 남긴다.
  묶음 안에도 `SIL` 이 있다. 양쪽으로 넘친 조각은 옆 장식으로 안 보고 로그에 남긴다.
- **두들 그룹** = 두들 조각 + `FILL` + 맨 아래 `SIL` = **흰 테두리** (시트 크기의 틀 — 칼선은 아니다: range.jsx 는 SIL 을 빼고
  그림 윤곽에서 칼선을 딴다, `decoBorder` 2026-09-22. 미리보기 그림도 SIL 을 빼고 캔버스는 그대로 뽑는다 — `exportPreviews(…, dropSil)`). 테두리는 최대 변의 6% 에서 시작해 한 장으로
  이어질 때까지 8 · 10 · 12 · 15 · 18% 로 키운다 (2026-09-17: SPARKLES 12% · DOTS 10% · BURSTPINK 8%, 나머지 6%).
- **두들 자리**는 스크립트 안 `DOODLE_ITEMS` 상자(원본 좌표 pt)로 정한다. 원본에서 두들을 옮기거나 더하면 상자를 고친다 —
  상자 밖 조각은 가장 가까운 상자로 가고 `build.log` 에 남는다.
- 원본의 흰(크림) 채우기는 **여러 글자·두들에 걸친 컴파운드 하나**다 → 풀어서(`noCompoundPath`) 조각마다 배정하고, 한 그룹에 여러 개면
  다시 컴파운드로 묶는다. 선 장식 밑에도 흰 조각이 있다.
- 미리보기 그림 = 그룹 경계 그대로(투명 PNG, 글자 높이 240px · 두들 200px). 파일 이름 = 그룹 이름의 공백을 밑줄로
  (`LTR_A_PINK.png`). 옆 장식이 있는 글자는 `LTR_C_R.png` · `LTR_C_PINK_R.png` 처럼 한 장 더. 색 그룹은 모양이 같아 치수는 원래 그룹만 잰다.
- 치수표 = 틀(그룹 경계, 옆 장식 넣은 틀은 따로) ÷ 기준 높이(몸통 높이 중앙값) — `aw` 틀 폭/높이 · `bl` 틀 위→몸통 바닥 ÷ 높이 ·
  `fh` 틀 높이 ÷ 기준 높이. 글자는 모두 **같은 배율**로 줄어든다 (그린 크기 차이를 살린다).

## 함정 (실측)

- 컴파운드를 푼 직후 `geometricBounds` 는 `app.redraw()` 뒤에 읽어야 맞다 — 안 그러면 34000pt 밖 좌표가 나왔다.
- `exportFile` 은 **활성 문서**를 내보낸다 — 임시 문서를 활성으로 안 바꾸면 라이브러리 전체가 PNG 한 장에 찍힌다.
- C 의 윗선은 몸통 폭 안에 있어 "좌우로 나간 것" 규칙으로는 몸통에 남았다 → 경계 밖으로 조금이라도 나가면 옆 장식.
- Pathfinder 는 칠 없는 패스에서 빈 결과를 낸다 → 단색으로 복사한 뒤 합친다. 구멍은 감긴 방향(넓이 부호)으로 가려 버린다.
- Offset Path 이펙트 `jntp 0` = 라운드 (캘리그래피 스크립트에서 실측한 매핑).
- 테스트 훅: `$.global.__EVERSTORY_ART_BUILD__ = { work: "<폴더>", workOnly: true }` → templates 를 안 건드리고 `cfg.report` 에 요약.
- 다시 만들어도 원래 글자·두들 그림은 픽셀 단위로 같다 (2026-09-17 색 그룹 추가 때 56장 비교). `.ai` 파일은 저장 시각이 들어가
  바이트는 달라진다 — 내용이 그대로인 라이브러리는 굳이 바꿔 넣지 않아도 된다.

## 레트로 말풍선 (`build_retro_bubbles.jsx`)

레트로 데코(`deco_art_v1.ai`, 원본 sticker sample 3)에는 글씨 스티커가 없어서 **같은 모양새로 스크립트가 그린다**
(2026-09-17 — 사용자가 시안을 보고 "다듬어 넣자"). Illustrator → File → Scripts → Other Script → `build_retro_bubbles.jsx`, 22초.
`templates/deco_art_v1.ai` 를 작업 폴더에 복사해 열고, 같은 이름 그룹이 있으면 지우고 다시 그린다 (기존 12종은 그대로).
요약 창에서 **"예"** 를 눌러야 `templates/deco_art_v1.ai` 와 `art_preview/deco_art_v1/DECO_YAY.png` … 6장을 바꾼다.

- 모양: 팝 색 물결 바탕 + 검정 테두리 + 크림 말풍선(꼬리) + 입체 그림자 + **Luckiest Guy** 글씨(색 · 검정 테두리 · 검정 그림자).
  색은 기존 레트로 데코의 채우기 색 그대로 (`COLORS`). 문구·색·꼬리 방향은 스크립트의 `BUBBLES` 표 —
  YAY! · BEST DAY · XOXO · WOW! · MY FAVE · YOU+ME. 이름(key)을 바꾸거나 더하면 range.jsx `DECO_BUBBLES_V1` 도 고친다.
- 규칙 (range.jsx 가 기대하는 모양): 그룹 `DECO <이름>` · **선(stroke) 없음** — 시트에 놓을 때 `resize` 가 선 굵기를 안 바꾸므로
  테두리는 모두 Offset Path 로 부풀린 채운 도형이다. 맨 아래 `SIL` = 모든 조각(바탕·그림자·말풍선·글씨)을 5pt 부풀린 합집합 =
  검정 바깥 테두리 = **칼선 한 조각** (그룹에서 가장 큰 도형이라 `_artOutlinePath` 가 고른다). 도구가 선 0 · SIL = 그룹 경계를 확인하고
  아니면 멈춘다.
- 요약에 **"⚠ 비율표가 range.jsx 와 다름"** 이 나오면 작업 폴더의 `DECO_BUBBLE_ASPECT_V1.txt` 로 `DECO_BUBBLE_ASPECT_V1` 을 바꾸고
  테스트를 돌린다 (그림자가 오른쪽으로 나가서 꼬리가 왼쪽인 것 1.3063 · 오른쪽인 것 1.2840).
- 서체가 없으면 멈춘다 — Luckiest Guy(Google Fonts, OFL)를 설치하고 Illustrator 를 다시 켠다 (실행 중에는 서체 목록을 다시 안 읽는다).
- 라이브러리 크기 267KB → 506KB (말풍선 6종). 같은 입력이면 그림이 픽셀까지 같게 나온다 (2026-09-17 두 번 실행).
- 칼선 구멍선 (2026-09-17 고침): 기존 레트로 데코 중 HEART · CUPCAKE · BONE · CAMERA · RAINBOW · FLOWER 는
  `_artOutlinePath` 가 고르는 가장 큰 도형이 **검정 테두리 고리(바깥선 + 라이브러리에서 약 6pt, 시트에서 약 0.2mm 안쪽 구멍선)** 라
  칼선에 안쪽 선이 하나 더 들어갔다 (실제 시트에서 FLOWER · CAMERA 칼선 두 조각). 이제 range.jsx `_artCutOuterOnly` 가
  **칼선 복제본에서** 가장 큰 윤곽과 감긴 방향이 반대인 선을 지운다 — 인쇄 그림의 검정 테두리는 그대로. 라이브러리 세 개
  (`deco_art_v1` · `deco_art_v2` · `alphabet_art_v1`) 71그룹을 Illustrator 로 점검하니 바뀌는 건 이 6종뿐이었다
  (두 조각 → 바깥선 한 조각, 칼선 경계 = 그림 경계 ±0.05pt). 다시 만든 레트로 시트에서 FLOWER · CAMERA 칼선 한 조각 확인.
  새 그림을 넣을 때도 가장 큰 도형은 바깥선 한 조각으로 두는 게 안전하다.

## 크리스마스 MERRY (`build_xmas_merry.jsx`)

`Everstory_xmas.jsx` 의 디자인 2번 **MERRY CHRISTMAS** (2026-10-07) 가 칸마다 복제하는 고정 그림을 만든다. 3초 남짓.
Illustrator → File → Scripts → Other Script → `build_xmas_merry.jsx` — 요약 창에서 **"예"** 를 눌러야 templates 에 덮어쓴다.

| 입력 (`assets/xmas_merry/`) | 결과 |
|---|---|
| `merry_lettering_trace.svg` (ChatGPT 레터링 `merry_lettering_src.png` 를 벡터화) | `templates/xmas_merry_art_v1.ai` — 그룹 `XM_FRAME` |
| `santa_hat_src.png` (ChatGPT 모자, 투명 PNG) | `templates/xmas_santa_hat_v1.png` (시트에 칸마다 놓는 그림) |
| (둘 다) | `templates/art_preview/xmas_merry_v1/` — `FRAME.png` · `HAT.png` · `SHAPES.json` (주문 보드 미리보기) |

- **XM_FRAME** (위→아래): `XM_CUT`(칠 없음 = 칼선 모양, 시트에서 KissCut 으로 옮긴다) · `XM_RIBBON` · `XM_LETTERING`(`XM_MERRY` · `XM_CHRISTMAS`) ·
  `XM_CREAM` · `XM_WHITE`. **선 없음** — 리본 테두리도 Offset Path ±3 으로 만든 채운 도형 (resize 가 선 굵기를 안 바꾼다).
- 배치 = ROUND 2 시안 확정값: 레터링 가로 0.8배 · 리본 = 참고 실측(가운데가 처진 곡선, 꼬리는 띠 끝보다 아래) ·
  크림 = (레터링 ∪ 리본 ∪ 가장 큰 얼굴·모자 자리) 를 +90 → −68 (틈 메우기 + 여백 22) · 흰 테두리 +24. 단위 = CHRISTMAS 폭 925.
  10-07: MERRY·CHRISTMAS 사이를 처음의 50% 로 (MERRY 118 내림) — 얼굴 자리도 줄어 얼굴 높이 0.6 → 0.49 (빌드 `FACE` = 시트 `MERRY` 표,
  `SHAPES.json` measure 로 테스트가 확인). 2″ 칼선 50.8 × 46.1mm.
- `SHAPES.json` 의 `measure` (칼선 bbox · CHRISTMAS 위·높이 · 이름 자리) 는 `Everstory_xmas.jsx` 의 `MERRY` 표와 같아야 한다 —
  `composed_preview_test.py` 가 확인한다. 다르면 작업 폴더의 `MERRY_TABLE.txt` 로 표를 고친다.
- 레터링 그림을 바꾸면 `merry_lettering_trace.svg` 부터 다시 만든다: 알파 2배 확대(LANCZOS) → 가우스 1.2 → 128 임계 마스크
  (`merry_lettering_mask2x.png`) → Image Trace (흑백 · path 85 · corner 40 · noise 30 · abutting) → SVG 내보내기.
- 테스트 훅: `$.global.__EVERSTORY_XMAS_MERRY_BUILD__ = { out: "<폴더>" }` → templates 를 안 건드리고 그 폴더에만 쓴다.
- 함정: 다른 문서로 복제할 때는 **레이어로만** 된다 (그룹 안으로 바로 넣으면 MRAP 오류) — 레이어로 복제한 뒤 같은 문서 안에서 옮긴다.

## 크리스마스 큰 글자 (`build_xmas_typo.jsx`)

2026-11-05 — 사용자 참고 4장 중 1~3번(빨강 글자 · 빨강 상자 · 외곽선)의 글자를 사용자가 준 SVG 그대로 쓴다 ("폰트 찾기가 힘들면 이 svg 파일 그대로").

| 입력 | 결과 |
|---|---|
| `assets/xmas_typo/christmas_template_trio.svg` (1254px 4분할 — 왼쪽 위 1번 · 오른쪽 위 2번 · 왼쪽 아래 3번) | `templates/xmas_typo_art_v1.ai` — 그룹 `XT_BIGTYPE` · `XT_REDBOX` · `XT_OUTLINE` (카드 1000 단위, 안에 CHRISTMAS · MERRY · FRAME · 칠 없는 CARD) |
| | `templates/art_preview/xmas_typo_v1/SHAPES.json` — 주문 보드 미리보기용 조각 모양 (`d` · `role` ink/fill) |

색은 그림이 아니라 `Everstory_xmas.jsx` 의 `TYPO_COLORS` 가 정한다 (이름이 `_FILL` 로 끝나는 조각 = fill 색). SVG 를 바꾸면 이 도구를 다시 돌리고 테스트(`composed_preview_test.py`)를 돌린다 — 조각 수(MERRY 5 · CHRISTMAS 9 …)를 확인한다.
SVG 를 여는 데 수십 초 걸린다. 높이 70 미만 조각은 카운터 칠이라 버리고, 3번의 작은 검정(R·A 구멍 둘레 고리)만 남긴다.

## 크리스마스 산타 (`build_xmas_santa.jsx`)

2026-11-06 — 사용자가 준 SVG 두 장(얼굴 없는 산타 몸 · 산타 모자)에 얼굴 누끼를 붙이는 디자인 10번.

| 입력 | 결과 |
|---|---|
| `assets/xmas_santa/santa_body.svg` (viewBox 683.34 × 849.45) · `santa_hat.svg` (1053.62 × 642.62) | `templates/xmas_santa_art_v1.ai` — 그룹 `XS_BODY` · `XS_HAT` (그림) · `XS_BODY_SIL` · `XS_HAT_SIL` (조각을 합친 바깥 윤곽 하나) — 모두 칠 없는 기준 사각 `REF` = SVG viewBox |

- 주문 보드 미리보기는 이 .ai 가 아니라 assets SVG 의 path 를 서버가 바로 읽는다 (`composed_preview._santa_draw`). SVG 를 바꾸면 이 도구를 다시 돌린다.
- 얼굴·모자 자리는 `Everstory_xmas.jsx` 의 `SANTA` 표 (몸 SVG 단위). 칼선 = 몸 윤곽 ∪ 모자 윤곽 ∪ 얼굴 윤곽 → 흰 테두리 + 틈 메우기.
- 함정: SVG 조각이 서로 **딱 맞닿기만** 해서(장갑·소매·장화·모자 챙) 그대로 합치면 떨어진 조각이 된다 → 한 겹 그룹으로 편 뒤 1 만큼 부풀려 **먼저 확장**하고 합친다 (부풀리기와 더하기를 한 번에 걸면 더하기가 먼저 돈다). 결과 보고에 "합친 윤곽 1조각" 이 나와야 한다.
- 테스트 훅: `$.global.__EVERSTORY_XMAS_SANTA_BUILD__ = { out: "<폴더>" }` → templates 를 안 건드리고 그 폴더에만 쓴다.

## 크리스마스 장면 (`build_xmas_scene.jsx`)

2026-11-12 — 사용자가 준 SVG(크림 바탕 · 왼쪽 위 MERRY CHRISTMAS · 왼쪽 아래 트리·선물·눈사람)의 비어 있는 오른쪽에 윗몸 누끼를 크게 넣는 디자인 11번.

| 입력 | 결과 |
|---|---|
| `assets/xmas_scene/merry_christmas_scene.svg` (viewBox 1254 정사각) | `templates/xmas_scene_art_v1.ai` — 그룹 `XC_TEXT`(글자) · `XC_FRONT`(트리·선물·눈사람) — 둘 다 사진 앞(11-13 사용자 "겹치면 사진이 제일 뒤") + 사진 왼쪽 판 `XC_TEXT_R` · `XC_FRONT_R`, 모두 칠 없는 기준 사각 `REF` = SVG viewBox · `templates/art_preview/xmas_scene_v1/TEXT.png` · `FRONT.png` · `TEXT_R.png` · `FRONT_R.png`(주문 보드 미리보기, viewBox 전체·투명 1254px) |

- SVG 는 이미지 트레이스 결과라 **바탕 패스에 그림 자리마다 구멍**이 뚫려 있다 → 바탕과 크림 부스러기(맨 위 단계의 그룹 아닌 것)는 버리고, 카드 색은 `Everstory_xmas.jsx` 의 `SCENE.bg`(SVG 바탕색 FCF5EE)로 칠한다.
- 그룹 고르기 = 맨 위 단계 그룹 중 폭 300 넘는 것, 세로 가운데가 위 절반이면 글자 · 아래 절반이면 그림. 둘 중 하나라도 없거나 둘 이상이면 멈춘다 (SVG 구조가 바뀐 것).
- 사진 자리는 `Everstory_xmas.jsx` 의 `SCENE` 표 (머리 폭 0.38 · 머리 띠 가운데 0.74 · 머리 위 0.20 — 11-12 시안 확정).
- **글자 크기** — **최종 (11-13 사용자 "오른쪽일 때 5% 만 줄이고, 왼쪽일 때는 오른쪽과 똑같이")**: 두 판 글자 = 같은 묶음 SVG 의 **1.045배**(1.1 × 0.95, 도구 `TEXT_K`). 오른쪽 판 = 가운데 고정 58,133~712,353. 왼쪽 판 = 같은 묶음을 오른쪽 정렬(오른쪽 끝 1226, `SIDE_L.textRight`) — 폭 654 라 참고 자리(오른쪽 가운데)에 두면 머리가 M·C 를 가린다 (누끼 22장 시안: 세로 가운데 14장 최대 8.4% · 오른쪽 판과 같은 높이 7장 5.4% · 위 100 3장 3.6% · 위 60 1장 0.3% → 처음엔 위 60) → 같은 날 "사진이 왼쪽일 때 오른쪽 때처럼 텍스트가 같은 높이에" = 왼쪽 판 글자 위 = 오른쪽 판 글자 위(133.3, 도구가 오른쪽 판 단어 묶음을 재서 맞춘다) — 머리가 첫 글자를 조금 가리는 사진이 생긴다(시안 7/22장, 최대 5.4% — 모자 챙·거품처럼 머리 옆으로 넓은 것), 사용자 결정. 오른쪽 판 가운데 고정 이유 = 왼쪽 끝 고정이면 머리가 CHRISTMAS 끝 S 를 가린다. 경과: 왼쪽 판 0.75배(참고) → 0.825배("10% 더") · 오른쪽 판 1.1배("오른쪽 판도 키워") → 둘 다 1.045배. `TEXT_R` 은 키운 `TEXT` 를 복제하므로 키우는 줄이 복제 앞에 있다.
- **사진 왼쪽 판 `_R`** (2026-11-13 사용자 "오른쪽 왼쪽 바꿔서도 — 사진 방향에 따라" → 같은 날 참고 이미지 "그냥 좌우반전만 주는게 아니라 이런식의 배치를 따라볼까"): 사진은 뒤집지 않고 장면을 참고 이미지(같은 1254 캔버스) 배치로 바꾼다 — 도구의 `SIDE_L` 표. 글자는 처음엔 단어마다 0.75배로 참고 자리(오른쪽 가운데)에 놓았다가 지금은 **오른쪽 판과 같은 묶음 그대로 오른쪽 정렬·같은 높이**(위 글자 크기 항목), 단어 밖 크림 부스러기는 뺀다. 그림은 **뒤집지 않고 0.88배**로 줄여 오른쪽 아래(728~1222 · 760~1219.6 — 참고 그림은 세로로 더 길어 폭을 맞췄다). 사람 자리는 `Everstory_xmas.jsx` `SCENE` 의 `headWL 0.42 · headCxL 0.28 · subjTopL 0.12`(시안 B). 처음 만든 단순 거울판(오른쪽 정렬 + 그림 뒤집기)은 같은 날 이 배치로 바꿨다. 오른쪽 판 두 장은 다시 만들어도 픽셀 단위로 같다 (11-13 비교).
- **눈 바닥 `XC_SNOW_<kind>`(+ `_R`)** (2026-11-13 사용자 "눈사람이 떠 있어 보여 — 눈을 넓게 깔든가 눈 색을 뚜렷하게, 옵션이 있어야" → PIL 시안 4개 → "보드에서 고르게" → **"하늘색 같은 거 말고 그냥 하얀색"**): SVG 의 눈 바닥은 바탕과 같은 크림색이라 안 보였다 (선물 아래 물결 · 눈사람 아래 둥근 홈 = 눈 자리). 도구의 `SNOW` 표 — 범프 [가운데 x, 꼭대기 y, r] 마다 원 + 아래까지 사각, 꼭대기는 그림 밑 윤곽(트리 기둥 1125 · 선물 1184~1219 · 눈사람 1162~1190)보다 위라 기둥·선물·눈사람이 눈에 박힌다. kind = MW 그림 밑 둔덕 · FW 카드 아래 전체(물결 띠 + 둔덕), **색 = 흰색 FFFFFF 한 색** (하늘색 눈 · 푸른 그림자 판은 같은 날 뺐다 — 되살리지 말 것). 사진 왼쪽 판은 둔덕을 FRONT_R 과 같은 변환, 띠는 그대로. 범프끼리 합치지 않고 겹쳐 둔다. 고르는 곳 = `Everstory_xmas.jsx` `SCENE_SNOWS`(NONE·MW·FW, 기본 MW) → 보드 `눈 바닥` 칸 · 대화창. 대지는 4개씩 줄로 놓는다 (`_abPos` — 한 줄이면 Illustrator 캔버스 16383pt 를 넘어 'CoOA' 오류).
- 2026-11-12 실측: 글자 조각 43 · 그림 조각 50 · 버린 조각 11. 뽑은 두 층을 크림 위에 겹치면 원본 렌더와 픽셀 100개(100만 중, 경계) 말고 같다.
- 테스트 훅: `$.global.__EVERSTORY_XMAS_SCENE_BUILD__ = { out: "<폴더>" }` → templates 를 안 건드리고 그 폴더에만 쓴다.

## 크리스마스 리스 (`build_xmas_wreath.jsx`)

2026-11-14 — 사용자가 준 SVG(크림 바탕 · 초록 사선 줄무늬 리스 + 빨간 리본 · 아래 MERRY CHRISTMAS 초록)와 참고 이미지(리스 안 원에 산타 모자 아이 사진) → 디자인 12번. 사용자 "MERRY 는 빨간색 크리스마스는 초록색으로".

| 입력 | 결과 |
|---|---|
| `assets/xmas_wreath/festive_green_striped_wreath.svg` (viewBox 1254 정사각) | `templates/xmas_wreath_art_v1.ai` — 그룹 `XW_FRONT` [`WREATH` · `MERRY` · `CHRISTMAS` + 칠 없는 기준 사각 `REF` = viewBox], 전부 사진 앞 · `templates/art_preview/xmas_wreath_v1/FRONT.png`(주문 보드 미리보기, viewBox 전체·투명 1254px) |

- 맨 위 단계 = 바탕 패스(대지 전체 + 구멍 — 버린다, 카드 색은 `Everstory_xmas.jsx` 의 `WREATH.bg` FCF6EC) + 큰 그룹 하나(줄무늬 + 리본 = 리스) + 낱글자 조각. 글자 = 위 끝이 y 1050 아래인 조각, 가운데 x 505 왼쪽 = MERRY · 오른쪽 = CHRISTMAS. 어디에도 안 맞는 조각이 있거나 글자 수가 모자라면 멈춘다 (SVG 구조가 바뀐 것).
- 색: MERRY = 리본 빨강 `C5040B` (M 가장자리 진초록 부스러기도) · CHRISTMAS = SVG 초록 `085D31` 그대로. R·A 속 크림 조각은 크림 그대로 (카드도 같은 크림이라 구멍처럼 보인다).
- 사진 원·사람 자리는 `Everstory_xmas.jsx` 의 `WREATH` 표 — 원 = 가운데 (0.496, 0.5008) · 반지름 0.264 (리스 안 구멍에 들어가는 가장 큰 원 r 334 보다 조금 작게 = 참고 이미지 사진 원 r ≈ 331), 원 바탕 F0E1D3 = 참고 사진 바탕색. 사람 = 머리 띠 폭 28% · 머리 위 26% (11-14 누끼 5장 시안 24·28·32% 중).
- 2026-11-14 실측: 리스 조각 27 · MERRY 8(빨강 6 · 크림 2) · CHRISTMAS 11(초록 9 · 크림 2) · 버린 조각 1.
- 테스트 훅: `$.global.__EVERSTORY_XMAS_WREATH_BUILD__ = { out: "<폴더>" }` → templates 를 안 건드리고 그 폴더에만 쓴다.

## 크리스마스 홀리데이 카드 (`build_xmas_holiday.jsx`)

2026-11-19 — 사용자가 준 SVG(청록 세로 카드 · 위 MERRY CHRISTMAS + Warm Holiday Wishes · 가운데 머리 없는 만세 산타 몸 + 반짝 선 · 아래 "With love," + 이름 "Olivia") → 디자인 13번. 사용자 "얼굴 누끼나 목까지 누끼를 딴 사진을 여기에 더할 수 있게 … 주문보드에 크리스마스 옵션으로".

| 입력 | 결과 |
|---|---|
| `assets/xmas_holiday/holiday_card_no_photo.svg` (viewBox 1122 × 1402 세로) | `templates/xmas_holiday_art_v1.ai` — 그룹 `XH_BODY` [`BODY` + 칠 없는 기준 사각 `REF` = viewBox] = **사진 뒤** · `XH_FRONT` [`TEXT` · `SPARK` + `REF`] = 사진 앞 · `XH_LOVE` [`LOVE` + `REF`] · `templates/art_preview/xmas_holiday_v1/BODY.png` · `FRONT.png` · `LOVE.png`(주문 보드 미리보기, viewBox 전체·투명 1122 × 1402) |

- **2026-11-21 사용자 "산타에 얼굴 붙이는 작업은 빼고 … 포토샵에서 산타를 만든 다음에 일러스트에선 산타 빼고 나머지만"** — 시트는 `XH_BODY` 를 그리지 않고 얼굴을 칼라에 맞추지도 않는다 (`Everstory_xmas.jsx` `HOLIDAY.santaInPhoto = true`). 사진 = 포토샵에서 합친 산타(몸 + 얼굴 + 모자 …) 누끼 통째, **쌓는 순서 = 카드 → 사진 → 글자·반짝 선 → With love·이름**. 사진 자리 = 무대 504 × 820(SVG 단위 — 폭 = 원래 몸 폭 310 ~ 814 · 위 340 · 아래 1160 = 부츠 바닥) 에 피사체 bbox 를 맞춤 · 가운데 x 562 · 아래 1160: 원래 몸에 얼굴만 얹은 그림이면 예전 자리·크기 그대로, 모자·큰 얼굴로 키가 커지면 산타 전체가 줄어든다 (반짝 선은 제자리).
  - 포토샵에서 합칠 때 쓸 산타 몸 = `assets/xmas_holiday/santa_body.png`(몸만 · 투명 · 2012 × 2116px) · `santa_body.svg`(벡터) — 2026-11-21 `templates/xmas_holiday_art_v1.ai` 의 `XH_BODY` 를 그대로 뽑았다 (빌드 스크립트가 만들지 않는다 — SVG 가 바뀌면 다시 뽑는다). Phase A 패널 `일러스트 합치기` 의 일러스트 파일로 고른다. 옆의 `santa_body.json` = 얼굴 자리표 (패널이 읽어 얼굴을 칼라 위에 올린다 — 값은 몸 그림의 보이는 폭·높이에 대한 비율: 가운데 x 0.5219 · 턱 0.198 · 상자 0.7435 × 0.7486 = `HOLIDAY` 표의 얼굴 상자 374 × 396 · 가운데 573 · 아래 736 을 몸 그림 기준으로 옮긴 것. 몸 그림을 다시 뽑으면 이 값도 다시 잰다).
  - 예전 방식(`santaInPhoto = false`, 코드·실측값만 남음) = 카드 → 산타 몸 → 얼굴 사진 → 글자·반짝 선 → With love·이름 (2026-11-20 사용자 "얼굴이 산타 일러스트보다 앞에 레이어에 있어야" — 처음엔 몸도 사진 앞이라 칼라가 턱 끝을 덮었다).

- 맨 위 단계 = 바탕 패스(대지 전체 + 글자 자리 구멍 — 버린다, 카드 색은 `Everstory_xmas.jsx` 의 `HOLIDAY.bg` 023949) + 낱글자·선·반짝 선 조각(크림) + 글자 속 구멍 조각(바탕과 같은 청록) + 그룹 하나(산타 몸). 자리로 나눈다 (SVG y 아래): 아래 끝 360 위 = 위 글자 줄 · 440~660 = 반짝 선 6개 · 위 끝 1190 아래 = 아래 글자 — 그 중 위 끝 1245 위 = "With love," · 아래 = 이름 "Olivia". 어디에도 안 맞는 조각이 있거나 조각 수가 모자라면 멈춘다 (SVG 구조가 바뀐 것).
- **이름 "Olivia" 는 버린다** — 시트가 고객 이름으로 다시 쓴다 (`HOLIDAY_NAME_FONTS` 첫 서체 Minion Bold Italic 로 "Olivia" 를 쓰면 SVG 와 폭·높이가 같다: 폭 281.5 · l 높이 78.6). `XH_LOVE` 는 이름이 있을 때만 쓴다 (이름을 비우면 With love 줄도 빠진다).
- 사진·이름 자리는 `Everstory_xmas.jsx` 의 `HOLIDAY` 표 — (아래 얼굴 상자는 예전 방식 값이다. 지금 사진 자리 = 위 무대) 사진 = 피사체 bbox 를 374 × 396 상자(SVG 단위 — 11-19 사용자 "얼굴 더 크게", 처음 340 × 360 의 1.1배)에 맞추고 가운데 x 573(칼라 U 가운데) · 아래 736(칼라 U 바닥 717.6 보다 조금 아래 — 턱이 칼라 가운데를 18 만큼 덮고 얹힌다. 목까지 딴 사진은 목 아래 잘린 선이 칼라 위에 보인다). 상자 위(340)가 위 글자 줄 아래 끝(318) 바로 밑이라 배치를 그대로 두고는 더 못 키운다.
- 2026-11-19 실측: 위 글자 조각 44 · 반짝 선 6 · 산타 몸 24 · With love 12 · 버린 조각 = 바탕 1 + 이름 10.
- 테스트 훅: `$.global.__EVERSTORY_XMAS_HOLIDAY_BUILD__ = { out: "<폴더>" }` → templates 를 안 건드리고 그 폴더에만 쓴다.

## 크리스마스 곁들임 시트 — 반 장 × 2 (`build_xmas_support_half.jsx`)

2026-11-26 — 2″·1.5″ 사진 스티커 주문에 곁들여 주는 사진 없는 스티커 시트. 사용자 "전체 시트가 너무 큰 것 같아서 반으로 나눠서 … 반 장씩 커스터머한테" · "같은 것 두 번". A5 한 장에 같은 디자인이 두 번 들어가고(아래쪽은 A5 가운데 기준 180° 돌림), A5 가운데(위에서 105mm)를 가로로 자르면 똑같은 148 × 105mm 반 장 두 개가 된다.

**템플릿의 머리·바닥 띠는 그대로 쓰지 않는다** (2026-11-26 사용자 "띠 없애기" — 처음엔 템플릿 그대로라 위 조각엔 로고 띠, 아래 조각엔 감사 문구·QR 띠가 붙어 두 조각이 달랐다). **대신 조각마다 바깥쪽 빈 띠 17.5mm 에 같은 브랜드 띠를 넣는다** (2026-11-28 사용자 "위아래로 우리 비즈니스"): `_brandBand` 가 템플릿에서 로고(`header_left`) · 감사 문구(`footer > column_1`) · QR(`footer > qr`)만 info 의 `brand_A` 그룹으로 꺼내 띠 가운데 높이에 한 줄로 놓고(로고 = 원래 왼쪽 자리 · QR = 원래 오른쪽 자리 · 감사 문구 = 둘 사이 가운데), 아래 조각엔 A5 가운데 기준 180° 사본 `brand_B`. 주문 정보(`header_right`) · 머리 줄 · 나머지 바닥 칸은 info 의 `header` · `footer` 그룹과 함께 지운다. `body` · `border`(A5 테두리) · `Regmark` 레이어는 그대로 둔다. 띠 내용 = 위에서 3.1–14.4mm, 스티커 칼선은 18.3mm 부터(간격 3.9mm). 템플릿 본문은 A5 가운데보다 2.2mm 아래(머리 20 · 바닥 15mm)라서 그림을 2.22mm 올려 A5 가운데에 맞춘다 — 위 반 장 그림이 본문 위로 1.6mm 나가지만 템플릿 머리 줄을 지워서 걸리는 것이 없다. 조각마다 바깥쪽 18.3mm 가 브랜드 띠 자리다 (잘라 내지 않는다). 시험 훅 `name` = 결과 파일 이름(같은 이름 문서가 열려 있을 때 따로 만들어 보기).

| 입력 | 결과 |
|---|---|
| `assets/xmas_support/xmas_support_half_v1.svg` (142 × 87.5mm · 1 단위 = 1pt · 맨 위 요소 `REF` + `S01`…`S15`) | `templates/xmas_support_half_v1.ai` — `KissCut`(칼선 30) → `Regmark` → `info`(body · border 만) → `PrintData`(`S01_A`… = 위 반 장 · `S01_B`… = 180° 사본, 그룹마다 그림 + `white_plate`) · `templates/xmas_support_half_v1_preview.png` |

- 반 장 하나 = 한 줄 글자 Merry Christmas 폭 80mm(세 번째 글자 SVG 의 다섯 번째 그룹) + 큰 아이콘 7(트리 1-4 · 순록 1-3 · 산타 얼굴 2-1 · 눈사람 1-2 · 요정 3-7 · 지팡이 1-12 · 리스 1-11) + 작은 아이콘 7(지팡이 2-9 · 종 2-8 · 양말 2-7 · 선물 2-6 · 진저 2-4 · 줄무늬 선물 3-4 · 별) = 15장. 아이콘 번호 = `묶음-순번` (`assets/xmas_icons/christmas_icons_{1,2,3}.svg`, 위 줄부터 왼쪽→오른쪽).
- 그림 SVG 는 `xmas_support/build_svg.py` 가 만든다 — 자리표 `layout_v1.json`(가운데 mm · 기울기 · 배율) + `icons.json`(아이콘 30개를 낱개로 나눈 것). 아이콘·자리를 바꾸려면 자리표를 고쳐 SVG 를 다시 만든 뒤 이 .jsx 를 돌린다. 묶음 1·3 은 색 맞춤(빨강·초록·노랑을 묶음 2 색 쪽으로, 검정 → 짙은 갈색 — 크림은 건드리지 않는다) 을 거친다.
- 칼선 = 그림을 합친 윤곽을 (1.5 + 메움)mm 키웠다 메움만큼 줄인 가장 큰 바깥선 (`Everstory_icon_stickers.jsx` 와 같은 방식, 메움 1→4mm 중 조각이 하나가 되는 첫 값). 흰 테두리 1.5mm.
- 2026-11-26 실측 (Illustrator 30.8.2): 칼선 30 · 노드 합계 1872(가장 많은 것 = 글자 157) · 칼선끼리 가장 가까운 곳 1.69mm(요정–리스) · A5 좌우 가장자리까지 3.63mm · 위·아래 가장자리까지 18.30mm · 자르는 선(105mm)까지 3.28mm · 자리 밖 0. 실제 출력·컷은 안 해 봤다.
- 테스트 훅: `$.global.__EVERSTORY_XMAS_SUPPORT_BUILD__ = { src: "<svg>", out: "<폴더>", cutsOut: "<json>" }` → 확인 창 없이 그 폴더에만 쓴다. `cutsOut` 을 주면 칼선 좌표(A5 테두리 왼쪽 위 기준 mm)를 써서 간격을 따로 잴 수 있다.
- 사용자가 저장 안 한 문서를 열어 둔 채 쓰므로, 스크립트는 문서를 이름으로 다시 찾고 메뉴 명령 앞에서 활성 문서가 자기 문서인지 확인한다 (`_own`).

## 리본 띠 (`build_ribbon_art.jsx`, 2026-11-27)

크리스마스 캐릭터 상품(얼굴 누끼를 산타·눈사람·루돌프·요정 몸에 얹은 사진)의 "Merry Christmas" 스타일.
Composed 시트의 **큰 사진 스티커(1.5″ 이상) 아래에** 글씨가 든 빨간 리본을 두른다 — 주문 보드 구성 미리보기의 `리본 띠` 칸.

| 단계 | 파일 |
|---|---|
| 그림 만들기 | `python3 scripts/art_library/ribbon/build_svg.py` → `assets/xmas_ribbon/ribbon_merry.svg` (176 × 57 단위. 글씨 = `assets/xmas_typo/merry_christmas_lettering_set_3.svg` 여섯 번째 그룹) |
| 라이브러리 | `build_ribbon_art.jsx` → `templates/ribbon_art_v1.ai` (그룹 `RIBBON MERRY`) + `templates/art_preview/ribbon_art_v1/RIBBON_MERRY.png` |
| 쓰는 곳 | `Everstory_range.jsx` — `COMPOSED_RIBBONS` 표 · `_composedRibbonBox`(자리, 순수 계산 — 보드 미리보기도 같은 함수) · `_drawRibbonBand`(그리기 + 칼선 합치기) |

- 리본·흰 판은 **칼선 박스 안**(아래 끝, 좌우 꽉)에만 그린다 → 배치 엔진·배치 지문·출력 검사(칼선 박스 = 셀)가 그대로다.
- 칼선 = 원래 칼선(사진 윤곽) ∪ 흰 판의 바깥 윤곽 (`_artOuterUnion`). 리본은 사진 **위**에 온다(다리·신발을 가린다).
- 치수(176 × 57)를 바꾸면 `COMPOSED_RIBBONS` 의 `aspect` 도 같이 바꾼다. 리본을 더 만들면 표에 한 줄 + 보드 `RIBBON_KEYS`.
- 대화창 실행에는 칸이 없다(주문 보드에서만 고른다).
