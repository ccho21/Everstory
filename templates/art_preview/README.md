# 이름·데코 미리보기 그림

주문 보드 `구성` 화면이 이름 스티커 글자와 데코를 그릴 때 쓰는 투명 PNG. 라이브러리(.ai)마다 폴더 하나.
Illustrator 결과와 같은 자리에 놓이도록 **그림 = 라이브러리 그룹의 geometricBounds 그대로**다 (여백 없음).

| 폴더 | 라이브러리 | 이름 스타일 | 파일 |
|---|---|---|---|
| `alphabet_art_v1/` | `alphabet_art_v1.ai` | 레트로 | `LTR_A.png` … `LTR_Z.png` (높이 240px) |
| `deco_art_v1/` | `deco_art_v1.ai` | 레트로 | `DECO_HEART.png` … 12종 + 말풍선 `DECO_YAY.png` … 6종 (높이 200px) |
| `alphabet_art_v2/` | `alphabet_art_v2.ai` | 버블 | `LTR_A.png` … + 옆 장식 넣은 틀 `LTR_C_R.png` · `LTR_V_L.png` · `LTR_Z_R.png` + 색 그룹 `LTR_A_PINK.png` · `LTR_C_PINK_R.png` … 77장 (모두 106장) |
| `deco_art_v2/` | `deco_art_v2.ai` | 버블 | `DECO_SMILE.png` … 27종 (흰 테두리 `SIL` 은 빼고 뽑음 — 캔버스는 테두리까지라 크기는 같다, 2026-09-22 · 글씨 두들 6종이 말풍선) |
| `xmas_merry_v1/` | `xmas_merry_art_v1.ai` | (크리스마스 MERRY) | `FRAME.png`(칼선 bbox 그대로, 폭 1200px) · `HAT.png` · `SHAPES.json`(칼선·크림 패스) — `build_xmas_merry.jsx` 가 만든다 · `/api/composed/xmasart` |
| `xmas_scene_v1/` | `xmas_scene_art_v1.ai` | (크리스마스 장면 11) | `TEXT.png`(MERRY CHRISTMAS — 11-13 1.045배, 가운데 고정) · `FRONT.png`(트리·선물·눈사람) + 사진 왼쪽 판 `TEXT_R.png`(TEXT 와 같은 1.045배 묶음, 오른쪽 정렬·같은 높이) + 눈 바닥 `SNOW_MW·FW.png`(+ `_R`, 11-13 흰 눈 — 사진 앞) · `FRONT_R.png`(0.88배 오른쪽 아래, 11-13 참고 이미지 배치) — SVG viewBox 정사각 전체, 투명, 1254px — `build_xmas_scene.jsx` 가 만든다 · `/api/composed/xmasart?name=SCENE_TEXT` |
| `xmas_wreath_v1/` | `xmas_wreath_art_v1.ai` | (크리스마스 리스 12) | `FRONT.png`(줄무늬 리스 + 리본 + MERRY 빨강 · CHRISTMAS 초록 — 11-14, 사진 앞) — SVG viewBox 정사각 전체, 투명, 1254px — `build_xmas_wreath.jsx` 가 만든다 · `/api/composed/xmasart?name=WREATH_FRONT` |
| `xmas_holiday_v1/` | `xmas_holiday_art_v1.ai` | (크리스마스 홀리데이 카드 13) | `BODY.png`(산타 몸 — **11-21 부터 미리보기·시트에 안 깐다**: 산타는 포토샵에서 합친 사진에 들어 있다, `HOLIDAY.santaInPhoto`. 예전 방식에서만 사진 뒤) · `TEXT.png`(MERRY CHRISTMAS · Warm Holiday Wishes — 사진 앞) · `SPARK.png`(반짝 선 — 사진 앞, **11-24 이름이 없으면 산타를 따라 옮기고 같은 배율로 키운다** = .jsx HOLIDAY `*NoName`) · `LOVE.png`("With love," — 이름이 있을 때만) · `FRONT.png`(= TEXT + SPARK, 미리보기는 안 씀 — 확인용) — SVG viewBox 세로 카드 전체, 투명, 1122 × 1402px — `build_xmas_holiday.jsx` 가 만든다 · `/api/composed/xmasart?name=HOLIDAY_TEXT` · `HOLIDAY_SPARK` · `HOLIDAY_LOVE` (`HOLIDAY_BODY` · `HOLIDAY_FRONT`) |
| `xmas_typo_v1/` | `xmas_typo_art_v1.ai` | (크리스마스 큰 글자 7~9) | `SHAPES.json` 만 (글자 조각 SVG 경로, 카드 1000 단위) — `build_xmas_typo.jsx` 가 만든다 · `xmas_choices` 가 `draw.typo.shapes` 로 넘긴다 |
| `ribbon_art_v1/` | `ribbon_art_v1.ai` | (Composed 리본 띠, 2026-11-27) | `RIBBON_MERRY.png`(빨간 리본 + Merry Christmas — 176 × 57 단위, 투명, 4배) — `scripts/art_library/build_ribbon_art.jsx` 가 만든다 · 자리는 `_composedRibbonBox` |

- 이름 규칙: `LTR_<A–Z>[_<색>][_L|_R]` · `DECO_<영문 대문자·숫자>` · `RIBBON_<영문 대문자·숫자>` — 그림 이름 = 라이브러리 그룹 이름의 공백을 밑줄로
  (`LTR A PINK` → `LTR_A_PINK`, 색은 대문자 3~12자). 보드 서버(`composed_preview.art_file`)가 이 모양이 아니면 404 를 준다.
- 버블 그림은 `scripts/art_library/build_bubble_style.jsx` 가, 레트로 말풍선 6장은 `build_retro_bubbles.jsx` 가 라이브러리와 함께 다시 만든다.
- 레트로 그림(v1)은 2026-09-17 에 같은 방식(그룹 → 임시 문서 → 아트보드 = 그룹 경계 → PNG24)으로 한 번 뽑았다.
  v1 라이브러리를 고치면 같은 방식으로 다시 뽑는다 (스크립트의 `exportPreviews` 를 v1 파일에 돌리면 된다).
- 그림이 없으면 보드는 색 타일(글자)·이모지(데코)로 대략 그린다 — 테스트(`composed_preview_test.py`)가
  range.jsx 의 치수표·색 표(`LETTER_ART_PAINTS_V2`)·데코 순서·말풍선 목록(`DECO_BUBBLES_V1` · `_V2`)에 있는 이름마다 그림이 있는지 확인한다.
