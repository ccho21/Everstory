# Everstory 스티커 제작 파이프라인

Adobe CC 2026 기반 스티커 시트 자동화. PSD 누끼/실루엣 → A5 그리드 배치 + 칼선 분리 → ET-8550 출력 + Summa D75 컷팅.

## MVP

첫 주력 상품은 **A5 커스텀 사진 다이컷 스티커 시트**. 대표 모드는 **Name Included** (사진 + 상단 헤더에 고객/주문 정보). 운영 메인은 **`Everstory_mixed.jsx`** (v23 multi-sheet, v2 브랜드 템플릿). 단일·전 사이즈는 한 시트 정책 — A5 한 시트만 생성, 넘치는 입력은 사이즈별 디자인 cap (auto-cap, 시트 물리 슬롯 수 기준) 으로 입력 단계에서 제한. **Package 만 다중 시트** — 넘치는 분을 버리지 않고 다음 시트로 배분한다 (기본 2장). 칼선 여백 (0/0.5/1/2mm) 은 고객 옵션이 아니라 내부 제작 옵션.

**`Everstory_mixed.jsx` 와 `Everstory_range.jsx` 는 목적이 다른 별도 스크립트다 (2026-09-16 사용자 결정 — 하나로 합치지 않는다).** mixed = **주문이 크기를 정하는 시트**(SKU·파일명 토큰 → 단일 사이즈 · 전 사이즈 · Package 3버킷). range = **스튜디오가 크기와 구성을 정하는 시트**(Composed: 고른 사진을 종류별 크기 범위로 자동 구성, 이름·데코 포함). 대화창은 Composed 전용이다 (2026-09-16 — 크기 범위·배치 후보 선택을 뺐다. Small/Large 엔진은 코드에만 남음). 사진 수 제한이 없다 — 기본 6장 선택, 더 고르면 시트당 최대 6장으로 나눠 큰 사진을 시트마다 고르게 배분하고(8 → 4+4), 종류 범위보다 작게 줄이지 않는다. Composed 의 사진 종류는 **파일명 버킷이 먼저 정한다** — 누끼 저장 때 스튜디오가 사진을 보고 누른 `SML` 얼굴 0.75–1.5″ · `MED` 상반신 1–2″ · `BIG` 전신 1.25–2.5″ (옛 `_XS`~`_XXL` · `_FAM` 도 읽음). 버킷이 없는 사진만 자동 판별(Vision) + 확인 창을 거친다 (2026-09-16 사용자 결정). 같은 버킷을 mixed Package 는 좁은 인치로 배정한다. 공통 코드는 각자 복사본으로 둔다 — range 의 "mixed.jsx 그대로" 구간. 주문 보드 `시트` 버튼은 mixed 를 실행하고, `구성` 버튼은 **Composed 미리보기** 화면을 연다 — range.jsx 엔진을 브라우저에서 그대로 돌려 시트를 미리 보고, `Illustrator 에서 만들기` 를 누르면 range.jsx 가 대화창 없이 그대로 만든다 (2026-09-16, `scripts/order_intake/composed_preview.*`). 미리보기에서는 **배치**(스타일 가운데·양옆·모으기·가장자리·아래쪽 · 이름 위치 · 좌우 바꿈 · 섞기)와 **사진별 크기**(0.75~2.5″ 최소·최대, 기본 = 파일명 버킷 범위), **사진별 장수 상한**(자동 또는 N장까지 — 상한이라 자리가 모자라면 더 적게 나온다, 2026-09-17), **이름 스타일**(레트로 = 글자마다 따로 떼는 v1 알파벳 + 레트로 데코 · 버블 = `알파벳 샘플_6` 글자 + `sticker sample 4` 두들 데코(칼선도 그림 윤곽 — 라이브러리 흰 테두리 `SIL` 은 뺀다), 2026-09-17 — 칼선은 모두 글자·그림 윤곽 여백 0, 흰 테두리는 다른 칼선처럼 마지막 오프셋이 만든다 (2026-09-22) — **이름은 두 장**(2026-09-23 사용자 "떨어진 글씨가 메인이고, 붙은 글씨는 보조"): 두 스타일 모두 첫 이름(위) = 떨어진 글자(글자마다 칼선 — 레트로 16mm · 버블 12.5mm(2026-10-20 글자 몸통 11.3·11.5mm 로 맞춤 — 레트로는 글자가 색 바탕 안에 있어 같은 유닛이면 버블이 커 보였다), 버블은 옆 장식 없음) + **작은 이름** = 같은 알파벳을 붙인 글자 10mm 로 한 장 더(이름 전체 칼선 하나, 시트 아래 첫 이름 반대쪽) — 크기 규칙 = **붙인 글자 10mm · 떨어진 글자 15mm**(버블은 12.5mm) — 작은 이름은 미리보기 `작은 이름 넣기/빼기` 로 주문마다 넣고 뺀다(`smallName`, 새 주문을 열면 넣기) — 버블 글자는 자리마다 색이 돌고, 데코는 두 스타일 모두 스티커 이름마다 다른 모양에서 시작해 다음 시트로 이어진다. 글씨 말풍선은 데코 칸 대신 시트당 2개까지 22mm(안 되면 19mm)로 반복 사진보다 먼저 자리를 잡고 데코 6개 안에서 센다. 버블 데코 그림은 12.84·10.7·9.6mm — 레트로(12.7·10)와 달리 칼선 여백만큼 박스가 더 크다 — 레트로 말풍선은 `scripts/art_library/build_retro_bubbles.jsx` 가 그린다)를 보면서 고르고 (이름 스타일은 주문 옵션 `Name style` 이 있으면 `job.name_style` 로 미리 골라진다, 2026-09-19), 완료 창이 자리·데코까지 미리보기와 같은지 확인한다 (배치 지문). 대화창 실행은 기본 배치·버킷 범위·레트로 그대로. range 는 File → Scripts 로 직접 실행해도 된다 (대화창).

상품/운영 정책은 [docs/business/business.md](docs/business/business.md).

## 디렉토리 구조

```
.
├── Everstory_mixed.jsx            # 운영 메인 (v23 multi-sheet). 단일/Package/전 사이즈, v2 브랜드 템플릿용, info > header > header_right TextFrame 주입
├── Everstory_range.jsx            # 스튜디오 구성 시트 — Composed(사진 수 제한 없음 · 시트당 6장 · 파일명 버킷 = 종류별 크기 · 큰 것부터 배치). mixed 와 목적이 다르다
├── Everstory_xmas.jsx             # 크리스마스 시트 — 1번 하트(얼굴 누끼 + ∪ 곡선 이름 + 흰 테두리 칼선) · 2번 MERRY(레터링·리본·크림·흰 테두리 = templates/xmas_merry_art_v1.ai 그림 + 얼굴·산타 모자 PNG·리본 이름, 2″ 6장) · 3번 오벌(크림 타원 + 레드 이중 링 + Merry/Christmas + 얼굴 + 원호 문구, 1.75″ 9장) · 사진 카드 A 카드·C 버건디 카드·D 누끼+이름 판(윗몸·전신 누끼 = 머리 띠 폭 맞춤, D 칼선 = _sil 윤곽 ∪ 판, 9장 — B 오벌 액자는 2026-10-13 뺐다) · 7~9 큰 글자 MERRY CHRISTMAS(2026-11-05 — 빨강 글자 · 빨강 상자 · 외곽선, 이름 없음, 정사각 카드 1.75″ 9장, 글자 = 사용자 SVG 를 뽑은 templates/xmas_typo_art_v1.ai, 머리는 MERRY 앞·몸은 CHRISTMAS 뒤에서 바탕색으로 사라짐) · 10 산타(2026-11-06 — 사용자 SVG 산타 몸·모자 = templates/xmas_santa_art_v1.ai, 얼굴 누끼 전용·이름 없음, 사이즈 = 칼선 높이 2″ 12장, 칼선 = 몸·모자·얼굴 윤곽 + 흰 테두리) · 11 장면(2026-11-12 — 사용자 SVG 크림 바탕 + 왼쪽 MERRY CHRISTMAS(11-13 1.045배)·트리·눈사람 = templates/xmas_scene_art_v1.ai(**사진은 맨 뒤** — 글자·눈·그림이 앞, 11-13 사용자 "겹치면 사진이 제일 뒤"), 비어 있는 오른쪽에 윗몸 누끼를 크게 = 머리 띠 폭 38% · 머리 위 20% · 몸 아래는 카드 끝이 자름, 이름 없음, 정사각 카드 2″ 6장, 칼선 = 카드 바깥 · 11-13 **사진 왼쪽 판** = 사진마다 좌우를 고른다(보드 사진 칸 `sceneSides` · 대화창은 시트 전체) — 사진은 그대로, 사용자 참고 이미지 배치 = 글자 = 오른쪽 판과 같은 1.045배 묶음을 오른쪽 정렬·같은 높이(11-13 "왼쪽일 때는 오른쪽과 똑같이" · "같은 높이에") · 트리·눈사람 0.88배 오른쪽 아래(안 뒤집음) = XC_TEXT_R·XC_FRONT_R, 사람 머리 폭 42% · 가운데 0.28 · 위 12%) · 11-13 **눈 바닥** = 보드 칸 `눈 바닥`(시트 전체 — 없음 · 그림 밑 둔덕 · 카드 아래 전체, **흰 눈만**(하늘색은 11-13 뺐다), 기본 둔덕 — SVG 의 눈이 바탕과 같은 크림색이라 눈사람이 떠 보였다) = XC_SNOW_MW·FW(_R), 사진 앞·카드 모양으로 자름. · 12 리스(2026-11-14 — 사용자 SVG 초록 줄무늬 리스 + 빨간 리본 + MERRY **빨강** · CHRISTMAS **초록** = templates/xmas_wreath_art_v1.ai, 리스 안 원(원 바탕 = 참고 사진 바탕색)에 누끼 = 머리 띠 폭 28% · 머리 위 26% · 원이 자름 · 얼굴 누끼는 원 가운데, 사진은 맨 뒤, 이름 없음, 정사각 카드 2″ 6장, 칼선 = 카드 바깥) · 13 홀리데이 카드(2026-11-19 — 사용자 SVG 청록 세로 카드: 위 MERRY CHRISTMAS + Warm Holiday Wishes · 가운데 머리 없는 만세 산타 몸 + 반짝 선 · 아래 "With love," = templates/xmas_holiday_art_v1.ai, **11-21 사용자 "산타에 얼굴 붙이는 작업은 빼고 … 포토샵에서 산타를 만든 다음에 일러스트에선 산타 빼고 나머지만"** — 스크립트는 산타 몸을 그리지 않고 얼굴을 맞추지도 않는다(`HOLIDAY.santaInPhoto`): 사진 = **포토샵에서 합친 산타**(몸 + 얼굴 + 모자 … 누끼 통째, 몸 그림 = assets/xmas_holiday/santa_body.png·svg 를 Phase A `일러스트 합치기` 로)를 가운데 무대(SVG 504 × 820 · 아래 = 원래 부츠 바닥)에 맞춰 넣는다 — 원래 몸에 얼굴만 얹은 그림이면 원래 크기, 모자·큰 얼굴로 키가 커지면 산타 전체가 줄어든다. 순서 = 카드 → 사진 → 글자·반짝 선 XH_FRONT. 사진 종류(버킷)는 보지 않는다. 예전 방식(스크립트가 몸 XH_BODY 를 그리고 얼굴 누끼를 칼라 위에 — 얼굴이 몸 앞, 11-20)은 코드·실측값만 남았다, **이름은 고객 이름으로 다시 쓴다**(Minion Bold Italic = Illustrator 에 같이 깔리는 가변 서체, 첫 글자만 대문자 · 비우면 With love 줄도 빠진다 = DESIGNS `optName`) · **이름이 없으면 산타 자리를 따로**(2026-11-24 사용자 "이름이 없을 때 너무 위에 올라와 있는 느낌" → ROUND 1 시안 C): 무대 1.08배 + 아래 SVG 1280(HOLIDAY `fig*NoName`), 반짝 선(XH_FRONT 안 SPARK · 보드 SPARK.png)도 같은 배율로 따라간다 — 이름 있을 때는 그대로 · **바탕색**(2026-11-25 사용자 "배경을 다른 색으로 … 크리스마스 테마로 여러개" → ROUND 2 "추천 5 + 크림 초록"): 보드 칸 `바탕색`·대화창(시트 전체, 기본 청록) = 청록·빨강·버건디·파인 초록·밤 남색·크림 + 초록 글자 (`HOLIDAY_COLORS`) — 그림의 글자 구멍(A·R 속)이 청록 조각이라 밝은 조각 = 글자색 · 어두운 조각 = 바탕색으로 다시 칠한다(.jsx `_holidayRecolor` · 보드 feColorMatrix), 세로 카드 폭 × 1.25 · 1.75″ 9장, 칼선 = 카드 바깥. 얼굴만 딴 사진을 고르면 몸 없이 얼굴만 크게 나온다). 참고 이미지 실측값
├── Everstory_birthday.jsx         # 생일 시트 (주문 보드·대화창 이름 = Special Day, 2026-10-13 — 파일명·_BDAY_·키 bday 는 그대로). **10-13 저녁 디자인 하나로 합침** (사용자 "3개로 나누지 말고") — 고르는 것 = 사진 팝/프레임 안 · 모양 4 · 색 6(BIRTHDAY·끝 하트 = 색마다 어울리는 진한 포인트 색) · 레이아웃 · 서체, 글자 = 제목 두 줄(기본 HAPPY / BIRTHDAY — **10-15 보드·대화창 `제목 윗줄·아랫줄` 칸에서 바꾼다**, 윗줄 검정·아랫줄 포인트 색, 한 줄만 쓰면 가운데·길면 두 줄이 같이 줄고 줄 간격도 같은 비율) + "문구 – 이름 ♥" 한 줄. 아래 1·2번은 목록에서 빠졌고 코드·실측값만 남았다 (프레임 안 POP_INSIDE 의 출처) — 1번 하트 사진(흰 사각 + HAPPY BIRTHDAY + 하늘 하트 안 사진 + 고객 문구 두 줄·빨간 하트 + 서명, 2″ 6장) · 2번 원 사진(이름·SPECIAL DAY 한 줄 + 손그림 하트 + 하늘 원 안 사진 + 문구, 1.75″ 9장 — 사용자 시안 #1) · 3번 팝 사진(2026-10-13 — HEART 가 시장 상품과 겹쳐서: HAPPY 검정·BIRTHDAY 빨강 + 운영자 색 프레임 + 머리만 프레임 밖으로(클립 = 프레임 ∪ 머리 둘레, Pathfinder) + "문구 – 이름 ♥" 한 줄, 2″ 6장. 옵션 = 레이아웃 2 · 제목 서체 3 · 문구 서체 2 · 색 6 · 모양 4(하트·기울인 하트·구름·원), 시안 = 아티팩트 VUujeTFuccnyMGyVuiumDA). 윗몸·전신 = 머리 띠 폭 맞춤(몸은 하트·원이 자름) · 얼굴 누끼 = 얼굴 상자. 참고 이미지 실측값
├── tests/                         # node 테스트 하니스 (2026-12-06 까지 sim/) — .jsx 에서 패커/배분층을 추출해 배치를 미리 검증 (tests/README.md)
├── apps/order_board_macos/        # `Everstory 주문 보드.app` 소스 (Swift WKWebView 창 — 화면·서버는 scripts/order_intake/webui.py, 2026-12-06 까지 prototypes/)
├── Everstory_CleanOffsetPath.jsx  # offset/compound path 내부 조각 제거 유틸
├── Everstory_address_labels.jsx   # Phase C — 주소 라벨. 모든 모드가 templates/address_label.ait 칸 위치를 쓴다 (2026-11-10 통일): 새 시트(주소+칼선) / 칼선 난 시트(주소만, 칼선은 화면 확인용) / 빈 칼선 시트(재고용) / 보내는 사람. 위·아래 여백에 TOP·BOTTOM
├── SHOPIFY_ORDER_DOWNLOAD.command   # Phase -1 런처 — 더블클릭하면 브라우저에 주문받기 화면. 이름은 바꿔도 됨
├── scripts/build_address_label_template.jsx  # 주소 라벨 템플릿 칸 크기 다시 만들기 — CELL_W_MM 만 고쳐 돌리고 .ai → templates/address_label.ait 로 이름 바꿈
├── scripts/doctor.py              # 읽기 전용 통합 건강검진 — 상품/매니페스트/페어/보존/백업/디스크/테스트
├── scripts/order_intake/          # Phase -1 — Shopify 주문 사진 다운로드·리네임 (scripts/order_intake/README.md)
├── scripts/art_library/           # 이름 스타일 라이브러리 도구 — 버블 원본 두 .ai → templates · 레트로 말풍선 그리기 (README.md)
├── scripts/face_probe/            # Composed 사진 종류 자동 판별 앱 (macOS Vision · JXA) — 파일명 버킷이 없는 사진용. range.jsx 가 File.execute() 로 띄운다 (README.md)
├── plugins/everstory_save/        # Phase A — UXP 패널 플러그인 (PS)
├── templates/
│   ├── address_label.ait          # 주소 라벨 칸 위치 SOT — 모든 모드 (OPOS 마크 + cut_1~12, 80×35.6mm · scripts/build_address_label_template.jsx 가 만든다)
│   ├── address_labels/            # 레거시 칼선 시트 .ai 보관용 — 현재 비어 있음(2026-09-21 조사)
│   ├── alphabet_art_v1.ai         # range.jsx 전용 — 이름 스티커 아트 알파벳, 레트로 스타일 (`LTR A` … 이름 규칙)
│   ├── deco_art_v1.ai             # range.jsx 전용 — 데코 스티커 12종 + 말풍선 6종(scripts/art_library), 레트로 스타일
│   ├── alphabet_art_v2.ai         # range.jsx 전용 — 버블 스타일 알파벳 (`LTR A` + `SIL`·`SIDE L/R`·`FACE` + 색 그룹 `LTR A PINK`, scripts/art_library 로 다시 만든다)
│   ├── deco_art_v2.ai             # range.jsx 전용 — 버블 스타일 두들 27종 (흰 테두리 `SIL` 포함 — 칼선은 SIL 을 빼고 그림 윤곽, 2026-09-22)
│   ├── art_preview/               # 주문 보드 구성 미리보기용 글자·데코 PNG (라이브러리마다 폴더, README.md)
│   └── template_cutout_v2.ait     # v2 브랜드 템플릿 (mixed·range 공용). info > body 142×175mm + info > header > header_right (TextFrame, 값만 주입)
├── assets/                        # 브랜드 로고·QR
│   └── style_refs/                # 제작 스타일 타깃 이미지 (AI 생성 샘플 등, README.md 색인)
├── projects/_labels.txt           # 주소 라벨 텍스트 (`intake.py --labels` 산출). **개인정보 · gitignore**
├── projects/{고객명 주문번호}/     # 예: `Naekyung Seong EVS-1007`. 구 폴더는 이름만 (`하린`) — 혼재 정상
│   ├── _order.json                # 주문 매니페스트 — 고객·SKU·옵션·사진 원본URL + `job`(제작 잡티켓) + `shipping`(배송지). 인테이크가 생성, Phase B 가 읽어 다이얼로그를 채움. **개인정보 · gitignore**
│   ├── 01_original/               # 원본 PSD/JPG/TIF
│   ├── 02_cutout/                 # Phase A 산출 (_clean.psd + _sil.png 페어)
│   │   └── _cutcache/             # .evcut = 재트레이스 캐시 · .evface = 사진 측정+확정 종류. 폴더 전체를 자동 정리 대상으로 보지 않는다
│   └── 03_output/                 # Phase B 산출 (.ai 시트)
└── docs/
    ├── business/                  # 사업·전략
    └── shopify/                   # 웹 스토어 — 어드민·카피·정책
```

## 파이프라인 요약

0. **Phase -1 — 주문 인테이크 · 주문 보드** (`scripts/order_intake/`): Shopify 주문 JSON → 프로젝트 폴더 생성 + Easify 사진 다운로드 + `{NN}_{BUCKET}_{원본명}` 리네임 + `_order.json`. 같은 화면이 **주문 보드**다 — 주문별 진행(받음 / 누끼 / 시트)을 **폴더만 보고** 표시한다 (별도 상태 파일 없음, 2초마다 네트워크 없이 자동 갱신). 인쇄·발송은 디스크에 흔적이 없어 표시하지 않는다. 보드는 다음 단계 앱도 대상까지 챙겨서 열어준다 — 행별 `누끼`(안 된 원본만 Photoshop 으로) · `시트`(Everstory_mixed.jsx 를 폴더 선택 없이 Illustrator 로) · `구성`(Composed 미리보기 → Everstory_range.jsx 를 대화창 없이. 헤더 `스크립트` 드롭다운(Composed · Christmas · Special Day)으로 **Ring**(2026-10-13 부터 헤더가 아니라 **Special Day 디자인 목록 맨 끝** — 고르면 배지 폼·Everstory_ring.jsx 그대로 · 테마는 레트로 파스텔 하나, 크리스마스 테마는 2026-10-13 뺐다 · 사이즈 1.5·1.75·2·2.5″(1.75″ 10-13 추가, 9장) · 글자 효과 없음·그림자·레트로, 기본 레트로 — 캘리그래피는 10-13 뺐다) · **Christmas**(Everstory_xmas.jsx — 1번 하트 이름 스티커 2026-10-06 · 2번 MERRY · 3번 오벌 배지 · 사진 카드 A·C·D 10-07, B 오벌 액자는 10-13 뺐다. **Special Day**(Everstory_birthday.jsx — 보드 이름만 10-13 Birthday → Special Day · 하트 사진 10-07 · 원 사진 10-10 · 팝 사진 10-13 → **10-13 저녁 디자인 하나로 합침**: 사진 팝/프레임 안 · 모양 · 색(포인트 색 따라감) · 레이아웃 · 서체를 폼에서 고른다, 문구·이름은 고객이 쓴 그대로 — **Special Day 상품 주문(SKU `EVS-SDAY-{PHOTO|RING|STRIPE}-XX`)은 `구성` 을 열면 스크립트·디자인(사진 스티커 → 팝 · 링 배지 → Ring · 스트라이프 배지 → Ring 스트라이프 레이아웃, 10-15)·문구·이름 또는 윗줄·아랫줄·1.5″·고객 사진 전부가 주문대로 채워진다** (2026-10-13, 인테이크 `job.special_day`)). Label(빈티지 라벨, Everstory_label.jsx)은 2026-10-13 사용자 결정으로 스크립트째 뺐다. 서체(Sofia Pro Soft · Great Vibes · Etna)는 Adobe Fonts 라 미리보기는 `/api/composed/font` 가 Illustrator 가 쓰는 파일을 넘긴다. MERRY 그림은 `/api/composed/xmasart`)으로 바꿀 수 있다 — 모두 왼쪽 폼 값으로 대화창 없이 만들고, 오른쪽은 .jsx 그리기를 SVG 로 옮긴 시트 미리보기(치수·색·글자 아치는 `composed_preview.ring_draw`·`xmas_choices`·`bday_choices` 가 .jsx 표에서 읽음, 2026-10-03) · 툴바 `주소 라벨`(--labels + Everstory_address_labels.jsx). 폴더/파일 전달은 osascript 가 `$.global.__EVERSTORY_LAUNCH__` 에 넣고 .jsx 가 읽자마자 지운다 (consume-once — 다음 수동 실행 오염 방지). **Easify CDN(`cdn.tigren.com`)은 업로드 90일 후 사진을 삭제한다** — 이 단계가 유일한 아카이브 경로다.
1. **Phase 0 — 수동 (Photoshop)**: `layers[0]` = 실루엣, `layers[1..N]` = 누끼+보정.
2. **Phase A — UXP 패널** (`plugins/everstory_save/`): `_sil.png` + `_clean.psd` 저장, longest 1800px. 버튼은 **`누끼 저장` 하나**(2026-12-04 — 사이즈 버튼 XS~XXL·종류 버튼 BIG/MED/SML 삭제, 사용자 "사이즈는 보드에서 조정하는 방향으로 가보자. 그럼 종류 버튼이 필요없지 않을까"): 원본 파일명에 인테이크가 붙인 표시(`_BIG` · `_XS` …)가 있으면 그대로 이어 붙이고, 없으면 표시 없이 저장한다 — 추측하지 않는다. **종류·크기는 주문 보드에서** 정한다 — 표시 없는 사진 = 미분류(1″ 부터 · 최대 크기까지, 막지 않음), 0.75″ 로 쓸 얼굴만 보드에서 '얼굴'로. 옛 표시는 range Composed 가 그대로 종류로 읽는다.
   - **일러스트 합치기 (2026-11-21)**: 같은 패널 버튼. `02_cutout` 의 얼굴 `_clean.psd` 를 연 채로 누르면 일러스트 파일을 골라(여러 장 가능 — 몸 + 모자 …) 전부 Place Embedded 로 한 줄로 나란히(일러스트들 왼쪽·가장 키 큰 것을 얼굴 높이에 맞추는 배율 하나) 놓고 캔버스를 내용의 가로 2배·세로 3배로 넉넉하게 잡고(2026-11-22 사용자 "지금보다 두배세배 크게" — 그림은 가운데·화면에 맞춰 보기, 빈 자리는 누끼 저장 때 잘라낸다) 레이어 이름을 정한다(얼굴 = `face` · 일러스트 = 파일 이름 · 순서 = 모자(파일 이름에 hat·모자) → 얼굴 → 나머지) — 사용자 "한곳에 넣기 · 충분한 아트보드 · 레이어 이름까지만", 자리 잡기·실루엣은 손으로 — 일러스트 옆에 같은 이름 `.json`(얼굴 자리표, 지금은 `assets/xmas_holiday/santa_body.json` = 홀리데이 카드 산타 몸)이 있으면 나란히가 아니라 **얼굴을 그 자리에 올려서**(턱이 칼라 위 · 얼굴 레이어가 위 · 머리 위 모자 자리 비움) — 같은 주문 `01_original/{NN}_illust_face{얼굴NN}.psd` 로 저장 = 새 원본 → 실루엣 그린 뒤 `누끼 저장` (파일명에 표시 없음 — 추측 안 함). 상세·PS 2027 함정은 [플러그인 README](plugins/everstory_save/README.md). 주문 보드 행 버튼 `합치기` 는 그 주문의 누끼 `_clean.psd` 를 Photoshop 으로 여는 것까지만 (보드는 PS 를 조작 못 함).
   - **NAME 수동 권고(D-11 미결정):** 후보 5–7장 중 최종 5장을 먼저 고르고 그 사진만 누끼한다. `5/7` 표시는 현재 파일 집계일 수 있으므로 시트 존재만으로 완료로 보지 말고 최종 5디자인·이름·시트/주문 수량을 확인한다. 저장 순번은 `max+1`이라 원본 번호와 다를 수 있다. 상세는 [컷오버 런북](docs/business/cutover_runbook.md) §12.
3. **Phase B — Illustrator** (`Everstory_mixed.jsx`): 폴더 → 페어 ListBox multiselect → 사이즈 (XS/S/M/L/XL/XXL · Package · 전 사이즈) → 시트 생성 → `03_output/` 자동 saveAs. 다이얼로그 5단계 (폴더 / 고객 정보 / 페어 / 사이즈+시트수 / 칼선 여백) — **고객 이름·주문번호·재질·사이즈·시트수·스티커 이름은 `_order.json` 의 `job` 블록에서 자동으로 채워지고 운영자는 확인만 한다** (SKU 해석은 인테이크가 한 번만 한다 — `job` 이 없는 구 매니페스트는 스크립트가 직접 해석하고, `intake.py --backfill-job` 으로 채울 수 있다). 받는 사람이 주문자와 다르면 (선물) 경고를 띄우되 헤더 이름은 자동으로 바꾸지 않는다. 값이 한 개로 안 좁혀지면 (매니페스트 없음, line item 마다 재질 다름 등) 그 칸은 기본값으로 두고 다이얼로그 상단에 이유를 띄운다 — 추측하지 않는다. **Package 입력은 파일명 `_BIG/_MED/_SML` 3버킷** — 정확한 인치는 스크립트가 시트 구성을 보고 배정한다 (레거시 6티어 토큰도 계속 읽음). Shopify `Mixed` 옵션 주문은 **전 사이즈 모드로 제작**.

4. **Phase C — 인쇄·발송 (주소 라벨)** (`Everstory_address_labels.jsx`): **모든 모드가 `templates/address_label.ait` 칸 위치를 쓴다** (OPOS 마크 + cut_1~12 = **80×35.6mm**(2026-11-10 사용자 "최소 80mm 폭", 77×34.2 에서 비율 유지 — 마크가 가장자리에서 20→17mm, 칸 크기는 `scripts/build_address_label_template.jsx` 의 CELL_W_MM), 칸 SOT 는 템플릿 — 2026-11-10 사용자 결정 "템플릿으로 통일". 옛 칼선 시트·인쇄 모드는 칸이 94.5×42mm 라 템플릿으로 자른 시트에 찍으면 주소가 칼선에 걸렸다). 대화창 모드 4개 — ① **새 시트**: 주소 + 칼선 같이, 마크 인쇄 → Summa OPOS 컷, **칼선은 12칸 전부**(2026-11-10 사용자 "키스컷은 전체 다" — 남은 칸은 ② 로 나중에 쓴다). ② **칼선 난 시트**: ③ 으로 잘라 둔 시트에 주소만 인쇄 — 칼선은 파랑 점선(CutContour 아님 → Summa 로 보내도 안 잘림)으로 12칸 다 보이고, 칼선·마크·TOP/BOTTOM 레이어는 인쇄 끔(PDF 저장에도 안 나간다). ③ **빈 칼선 시트(재고용)**: 마크 + 12칸 칼선 + TOP/BOTTOM 만 인쇄 → OPOS 컷. ④ **보내는 사람**. 모든 시트 위·아래 여백 가운데(Regmark 바깥 여백의 가운데 — 템플릿 기준 위 18mm·아래 282mm)에 `▲ TOP · 프린터에 이쪽이 먼저 들어감 ▲` / `▼ BOTTOM ▼` (AppleSDGothicNeo 9pt, K80) — 잉크젯은 페이지 위부터 찍어 TOP 이 먼저 들어간다(드라이버 180° 회전 끔 기준). 본문 12pt(칸에 안 맞으면 자동 축소), 주소·보내는 사람은 **칼선 안 정가운데 — 잉크 기준**(사본을 윤곽선으로 바꿔 잰다, point text 경계는 어센트·디센트 때문에 치우침), ① 은 같은 시트 재급지 시 마크가 겹쳐 찍히니 한 시트는 한 번에. 아래 레거시 모드는 **대화창에서 뺐다 (2026-11-10, 코드·tests 만 남음, testConfig 로만 돈다)** — 레거시 = **칼선 선(先) 일괄 · 인쇄 후(後) 분할.** 무지 방수 시트에 12분할(2×6) 칼선만 낸 빈 시트를 Summa 로 미리 만들어 재고로 두고(CUTLINE 모드, 한 번), 주문이 3건 오면 같은 시트의 1~3번 칸에만 인쇄한다(PRINT 모드). 다음에 2건 오면 4~5번 칸. 주문이 12건씩 들어오지 않아 시트를 채우려 기다리거나 9칸을 버리는 문제를 없앤다. 주소는 `intake.py --labels` 가 `_order.json` 의 `shipping` 에서 뽑아 텍스트 파일로 준다.
   - **남은 칸을 파일로 추적하지 않는다 — 실물 시트가 곧 상태다.** 뗀 자리가 눈에 보이므로 시작 칸 손 입력이 상태 파일보다 정확하고, 어긋날 수가 없다.
   - 이 방식의 알려진 위험과 완화책(**되돌리지 말 것**): ① 재급지 잼 → **급지 선단 20mm 를 통째로 무칼선**으로 남겨 픽업 롤러가 잘린 모서리를 물지 않게 한다. ② 재급지 정합 드리프트(±1mm, 아래 행일수록 큼) → 텍스트를 칸 **중앙**에 두고 칼선에서 **5mm 안쪽**으로 넣어 오차를 양쪽으로 분산하고, 인쇄를 **위 행부터** 채워 오차가 작은 칸을 먼저 소진한다.
   - 잉크 내수성은 코드가 보장 못 한다. 방수 시트라도 잉크가 안 물면 번진다 — 용지 설정을 바꿔가며 물 한 방울 + 손톱 테스트로 먼저 확인할 것.
   - Summa 는 무지 시트라 등록마크(OPOS)로 맞출 대상이 없다. 기계 원점 기준으로 자르므로 칼선 시트에 마크를 넣지 않는다.

## 고정 컨벤션 (변경 시 파이프라인 깨짐)

`_cutcache/*.evface`에는 Vision 측정값과 운영자가 확인한 사진 종류가 함께 있다. 파일명 버킷이 있으면 종류는 파일명에서 먼저 정하고 이 캐시를 읽지 않는다. 버킷 없는 입력은 캐시 제거 뒤 재측정·재확인이 필요할 수 있다. `.evcut` 재생성 가능 여부와 `.evface` 보존 판단을 구분한다.

- **AI 레이어**: `PrintData` (raster), `KissCut` (cutline), `info` (템플릿 디자인). z-order 위→아래 = `KissCut` → `info` → `PrintData` (+ trace 중 hidden `TraceStash` 임시 레이어).
- **TextFrame (template_cutout_v2.ait)**: `info > header > header_right` (필수, **TextFrame** — PathItem 아님). 폰트/사이즈/우측 정렬은 .ait 가 보유, 스크립트는 `.contents` 만 inplace 교체.
- **PathItem (template_cutout_v2.ait)**: `info > body` (사진 pack 영역, 142×175mm, 필수).
- **Spot color**: `CutContour` — M=100, SPOT (Summa/Roland 표준).
- **파일명**: 주문 인테이크 산출 `01_original/{NN}_{TOKEN}_{원본명}.{ext}`. 토큰은 Package 면 버킷(`01_BIG_IMG_6425.jpg`, 속성 `Big/Medium/Small print` 에서), 그 외 상품이면 티어(`01_XS_IMG_1242.jpg`, SKU `EVS-FACE-19-WM` 에서). `Mixed` 는 전 사이즈 모드라 토큰 없음. 이어서 `01_original/cute_pet.psd` → `02_cutout/{folderName}_NN_clean.psd` + `{folderName}_NN_sil.png` (예: `로운_01_clean.psd`, `로운_01_sil.png`) → `03_output/{YYYYMMDD_HHMMSS}_1in_sheet01.ai` (Package `PKG` · 전 사이즈 `ALL` 태그). 다중 시트는 같은 timestamp prefix 에 `_sheet01`, `_sheet02` … 로 이어진다.
- **폴더명**: 영어 (`01_original` 등) — macOS NFD vs JS NFC 비교 실패 회피.

## 작업 원칙

- **방어 코드 추가 금지**: RGB 강제 변환, face crop, 빈 PNG 검증, 클립보드 경합 처리 등은 추가하지 않음. 사용자가 입력·환경을 수동 통제.
- **Phase A 액션 호출 없음**: 레이어 visibility 토글 + 저장만. Select Subject / Levels 같은 PS 액션 호출 안 함.
- **외곽선 그대로 사용**: offset/simplify 는 v4 에서 제거. cutline 품질은 Image Trace 파라미터로만 조정. cutline offset/smooth 는 수동 작업 (스크립트는 1mm/2mm 만큼 이미지 inset 만 함).
- **Make Work Path / SVG 경로 명시적 기각**: noise/분리 패스 문제로.
- **AI 자동화는 ExtendScript** (`.jsx` + DOM + `executeMenuCommand`), **PS 자동화는 UXP** (`.js` + batchPlay).

## 하드웨어

- **프린터**: Epson ET-8550 (염료 잉크)
- **컷터**: Summa D75 — CutContour 스폿 인식, 노드 500-1500개 선호 (Image Trace 2.0px tolerance 기준)

## 문서 인덱스

각 디렉토리는 역할로 분리한다 — **business**: 사업·전략 / **shopify**: 웹 스토어 운영 문서 (어드민·카피·정책).

- [**Everstory Doctor v1**](docs/doctor.md) — 파일을 바꾸지 않는 단일 운영 건강검진과 판정 기준
- [**비즈니스**](docs/business/) — 사업·전략 (의존 계층: Fact → Plan → Open)
  - [products.md](docs/business/products.md) — Layer 1 Fact. Launch SKU·Package 규칙·사이즈·가격·사진 QC (상품 SOT)
  - [expenses.md](docs/business/expenses.md) — Layer 1 Fact. 영수증·인보이스·운임·구독 raw (비용 SOT)
  - [business.md](docs/business/business.md) — Layer 2 Plan. 사업 정의·원가/마진 모델·채널·배송·런칭 목표. raw 는 products/expenses 인용
  - [pending.md](docs/business/pending.md) — Layer 3 Open. 미확정·측정·결정 보류 항목 SOT
  - [plan.md](docs/business/plan.md) — Layer 0 Meta. 문서 목적·중요도·계층
- [**구현**](plugins/everstory_save/) — Phase A UXP 패널 플러그인 설치/사용
- [**Shopify**](docs/shopify/) — 웹 스토어
  - [plan.md](docs/shopify/plan.md) — Shopify 문서 목적·중요도·정리 계획
  - **셋업·어드민**
    - [settings_checklist.md](docs/shopify/settings_checklist.md) — 1A–1J 설정 체크리스트와 통합 smoke test
  - **카피·콘텐츠**
    - [pages_copy.md](docs/shopify/pages_copy.md) — About/FAQ/가이드/Contact 페이지 카피
    - [product_descriptions.md](docs/shopify/product_descriptions.md) — 운영 상품 설명
    - [footer_copy.md](docs/shopify/footer_copy.md) — 한국어 footer 카피
    - [photo_shotlist.md](docs/shopify/photo_shotlist.md) — 촬영 체크리스트
  - **정책**
    - [policies.md](docs/shopify/policies.md) — 환불/배송 정책 본문
