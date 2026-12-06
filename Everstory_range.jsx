// ═══════════════════════════════════════════════════════════════
//  Everstory Range 시트 — 스튜디오 구성 시트 (Composed). Small / Large 면적 등급 엔진은 코드에만 남아 있다.
//
//  2026-09-16 대화창 정리 (사용자): Composed 만 — "크기 범위"·"배치 후보" 선택을 뺐고, 사진 수 제한이 없다
//  (기본 6장 선택, 더 고르면 시트당 최대 6장으로 나눠 여러 시트). 창은 두 열이라 버튼이 화면 밖으로 안 나간다.
//  아래 Small/Large 설명은 그 엔진의 기록이다 (테스트 훅으로만 실행).
//  주문 보드 '구성' 화면(scripts/order_intake/composed_preview.*)이 이 파일의 Composed 엔진을 브라우저에서 그대로 돌려
//  미리 보여주고, "Illustrator 에서 만들기" 는 $.global.__EVERSTORY_LAUNCH__.composed 로 값을 넘겨 대화창 없이 만든다
//  (_composedLaunchOptions). 미리보기와 공유하는 순수 함수(_composedHero · _composedPackExtras · _composedDeal)를 고치면
//  미리보기도 같이 바뀐다 — 최상위 함수·대문자 상수 규약(두 칸 들여쓰기)을 지킬 것 (추출기가 그 모양만 읽는다).
//
//  Everstory_mixed.jsx 를 건드리지 않고 같은 입력(02_cutout 페어) · 같은 템플릿 ·
//  같은 출력(03_output .ai) 규약으로 새 배치 방식을 시험한다. 결과가 좋으면
//  mixed.jsx 의 한 모드로 흡수하는 것이 다음 단계다.
//
//  상품 결정:
//   · Small = 1″ / 1.25″, Large = 1.5″ / 2″ — 2026-09-13 부터 이 숫자는 **긴 변이 아니라 면적**이다
//     ("1″ 스티커" = 1×1인치 면적 645mm²). 셀은 사진 비율대로 w=√(A·a), h=√(A/a), 최장변 상한 Small 2″ / Large 3″(가정).
//     정사각 사진은 예전과 같고 전신 사진은 세로로 길어진다 — 긴 변 기준에선 전신이 조각이 되고 얼굴 누끼만 커 보였다(사용자).
//     1.75″(44.45mm) 는 2″ 로 통일하며 폐기한 사이즈라 넣지 않는다. 2.5″ 도 제외.
//   · 디자인 1 · 4~6 → 1시트, 8 → 2시트 (4+4). 상품 SKU 는 1/4/8.
//   · 사진마다 두 등급 각 1장 이상(가능하면 — 못 넣으면 완료 메시지에 ⚠), 시트 안 사진별 최소 2개, 사진별 총수량 차이 ≤ 2.
//   · 배치 = 높이군 행 조판: 높이 비슷한 셀끼리 한 행, 아랫선 정렬, 양끝 맞춤. 열 정렬·칸 비우기 없음. 회전 없음.
//   · 이름 스티커(다이얼로그 "스티커 이름", A–Z 아트 알파벳 16mm)는 위 가운데. 이름 중간 높이까지 오는 세로 셀(전신 사진)이
//     있으면 이름 양옆에 세운다. 데코(deco_art_v1.ai, 디자인 수 + 2, Small 0.5″ / Large 0.75″)는 행의 남는 폭에 자리를
//     예약해 넣는다. 이름을 비우면 이름·데코 둘 다 없다. 한글·숫자 이름도 마찬가지(아트는 A–Z 뿐).
//   · 셀 = 칼선까지 포함한 박스. 셀 사이 최소 간격 1.5mm (mixed.jsx 와 동일).
//   · 주문 매니페스트 프리필은 이 테스트 파일에 없다.
//
//  배치 엔진 (v3, 2026-09-13): 순수 ES3, Adobe API 없음, 결정적 완전 열거(수백 조합). Node 검증 tests/range_layout_test.js.
//  이름·데코 그리기 엔진은 mixed.jsx 에서 복사 — 고칠 일이 있으면 mixed.jsx 를 먼저 고치고 여기로 복사한다.
//
//  그리기 파이프라인: 아래 "mixed.jsx 그대로" 구간은 Everstory_mixed.jsx 2026-09-06 판을
//  글자 그대로 복사한 것이다. TRACE_OPTS / CUT_CACHE_* 가 같아야 02_cutout/_cutcache 의
//  .evcut 을 **공유**한다 (이미 트레이스한 디자인은 여기서도 트레이스 0회).
//
//  ── Composed (사진 구성 시트, v2 2026-09-16 · 대화창의 유일한 모드) ──────────────────────────
//   · 사진 수 제한 없음. 시트당 1~6장 (COMPOSED_PER_SHEET) — 더 많으면 _composedDeal 이 시트를 늘리고 범위 상한이 큰
//     사진부터 돌아가며 나눈다 (8 → 4+4, 7 → 4+3). 사진이 적은 시트는 사진당 장수 상한·같은 사진 거리 기준을 비례로 푼다.
//   · 메인 기본은 선택 목록 첫 사진, 대화창에서 바꿀 수 있다 — 메인이 가장 큰 등급을 갖는다. 메인이 없는 시트는
//     그 시트가 처음 받은 사진(= 가장 큰 종류)이 메인.
//   · 종류 범위(최소·최대)는 지킨다 — 자리가 모자라도 크기를 줄여 넣지 않고 누락으로 보고한다.
//   · 크기 = **인치 사다리의 긴 변** 2.5·2·1.5·1.25·1·0.75″ (mixed.jsx TIER_SIZE_MM 과 같은 값, `_tierBox` 와 같은 규약).
//     짧은 변은 **실제 칼선 비율**로 따라온다. 2.5″ 는 언제나 63.5mm — 예외는 짧은 변 하한(10mm)에 걸릴 때뿐.
//     v1 의 역할×등급 목표 면적(refAspect 0.73)은 폐기: 비율 0.38 짜리 전신에서 긴 변이 88mm 까지 갔다.
//   · **사진 종류가 크기 범위를 정한다** (COMPOSED_SHOT_TYPES, 2026-09-16 사용자 확정):
//     얼굴 0.75~1.5″ · 상반신 1~2″ · 전신 1.25~2.5″ · 커플·단체 2~2.5″ · 반려동물 얼굴 0.75~1.25″ · 반려동물 전신 1.25~2.5″.
//     종류는 **파일명 표시가 먼저** 정한다 (COMPOSED_NAME_TYPES): 누끼 저장 때 붙인 _SML 얼굴 · _MED 상반신 ·
//     _BIG 전신 (옛 _XS~_XXL · _FAM 도 읽음). 표시가 있는 사진은 측정도 확인 창도 없다.
//     표시가 없는 사진만 scripts/face_probe 앱(macOS Vision)이 얼굴 높이 ÷ 칼선 높이와 얼굴·사람 수로 자동 판별하고,
//     확인 창에서 운영자가 고친다. 반려동물·얼굴 없는 사진은 운영자가 고른다. 확정값은 _cutcache/*.evface.
//   · 등급별 장수는 고정이 아니라 **면적 배분**으로 뽑는다 (COMPOSED_GRADE_SHARE = 레퍼런스 목업 실측).
//     그 등급을 쓸 수 있는 사진만 센다 — 얼굴만 있는 주문엔 2″·2.5″ 가 없고, 그 몫은 다른 등급으로 간다.
//   · 배치 = **큰 것부터**. 앞 6장은 서로(+이름·시트 모서리) 가장 먼 자리로 분산하고, 나머지는 빈틈에 밀착한다.
//     사각형(셀) 충돌 + 간격 1.5mm. 격자·행 구조 없음, 같은 사진은 떨어뜨린다. 결정적(난수도 변형 탐색도 없다).
//   · **배치 선택** (2026-09-16 사용자 — 주문 보드에서 그림으로 보고 고른다. 대화창에는 없다):
//     스타일(COMPOSED_STYLES: 가운데·양옆·모으기·가장자리·아래쪽) · 이름 위치(왼쪽·가운데·오른쪽) · 좌우 바꿈 · 섞기 번호.
//     스타일은 큰 조각이 끌리는 자리만 바꾸고 크기·장수 계획은 그대로다. 섞기도 정수 해시라 결정적이다 —
//     같은 선택이면 미리보기와 Illustrator 가 같은 자리를 낸다 (완료 창이 _composedLayoutSig 로 확인).
//     선택이 없으면(대화창 실행) 가운데 · 이름 왼쪽 = 예전 배치 그대로.
//   · **크기 직접** (2026-09-16 사용자, 주문 보드): 사진마다 [최소, 최대] 인치(pair.sizeRange)를 고르면 종류 범위 대신 쓴다 —
//     시트 나누기·배치·검사기 모두. 고르지 않은 사진은 종류 범위 그대로.
//   · **장수 상한** (2026-09-17 사용자, 주문 보드): 사진마다 pair.maxCopies 를 정하면 그 사진은 그 장수를 넘지 않는다.
//     비우면(0) 지금처럼 엔진이 정한다. 상한일 뿐이라 자리가 모자라면 더 적게 나올 수 있고, 남는 자리는 다른 사진이 채운다.
//   · **셀 = 사진 + 2×흰 테두리(rim)**. rim = 다이얼로그 "칼선 여백"(Composed 기본 1mm). 칼선은 사진 윤곽에 맞추므로
//     나중에 칼선을 rim 만큼 바깥으로 오프셋해도 이웃 칼선과 1.5mm 가 남는다. rim 을 0 으로 고르면 그 여유가 없다.
//   · **칼선을 배치보다 먼저** 준비한다 (_produceComposedSheet ①) — 크기가 칼선 비율에서 나오기 때문. 캐시 히트면 트레이스 0회.
//   · 사진 배치도 칼선 기준(_placeComposedSticker) — 투명 캔버스 여백이 스티커를 줄이지 않는다. Small/Large 는 기존 경로 그대로.
//   · 이름·데코는 기존 엔진 그대로 쓰고 자리만 정한다.
//   · **이름 스타일** (2026-09-17 사용자, 주문 보드에서 고른다 · 대화창 실행은 retro): COMPOSED_NAME_STYLES —
//     retro = alphabet_art_v1 + deco_art_v1 (글자마다 칼선, 예전 그대로) · bubble = alphabet_art_v2 + deco_art_v2
//     (글자를 살짝 겹쳐 쓰고 이름 전체 윤곽을 합친 칼선 하나 — _drawNameHalo. 옆 장식은 줄 맨 앞·끝 글자만).
//     이름·데코 칼선은 그림 윤곽 그대로(여백 0, 2026-09-22 사용자) — 흰 테두리는 다른 칼선처럼 마지막 오프셋이 만든다.
//     bubble 은 이름·데코 박스를 칼선 여백만큼 넓게 잡아, 나중에 칼선을 오프셋해도 이웃과 간격이 남는다.
//     bubble 글자는 자리마다 색을 돌린다 (LETTER_PAINT_CYCLE_V2 · 색 그룹 'LTR A PINK').
//     미리보기 그림은 templates/art_preview/<라이브러리>/ (라이브러리를 고치면 다시 뽑는다 — templates/art_preview/README.md).
//   · **데코 돌리기** (2026-09-17): 스티커 이름마다 다른 데코로 시작하고 다음 시트는 이어서 (_composedDecoStart).
//   · **말풍선** (2026-09-17 사용자): 글씨 두들은 12.7mm 데코 칸에서 안 읽혀서 시트당 COMPOSED_BUBBLE_MAX(2)개까지
//     22mm(안 되면 19mm)로 따로 자리를 잡는다 — 사다리 사진 뒤 · 빈틈 추가 사진 앞, 데코 6개 안에서 (_composedPlaceBubbles).
//     레트로 말풍선 그림은 scripts/art_library/build_retro_bubbles.jsx 가 deco_art_v1.ai 에 그린다.
//
//  검증: tests/range_layout_test.js · tests/range_name_test.js · tests/range_output_test.js · tests/range_composed_test.js.
//  Illustrator 실행은 테스트 시트로.
//
//  사용: File → Scripts → Other Script → Everstory_range.jsx
// ═══════════════════════════════════════════════════════════════

// #target illustrator

(function () {
  "use strict";

  var SCRIPT_VARIANT = "range composed (2026-09-16)";
  var SCRIPT_TITLE = "Everstory Composed Sheet";
  var MM_TO_PT = 2.834645;

  // ── 시트 (Everstory_mixed.jsx 2026-08-25 운영 상수와 동일) ─────
  var BODY_PADDING_X_MM = 0;
  var BODY_PADDING_Y_MM = 1.5;
  var GAP_DEFAULT_MM = 1.5;

  // ── 범위 ─────────────────────────────────────────────────────
  // 대화창은 Composed 만 고른다 (2026-09-16 사용자: "크기 범위 선택은 빼고 한 가지로", "배치 후보도 뺀다").
  // Small/Large 엔진은 지우지 않았다 — 테스트 훅(options.range = "small"/"large")으로만 돈다.
  // 2026-09-12 사용자: Small 은 1 / 1.25″ 두 크기만 (0.5·0.75 제외 — "너무 많고 별로"), Large 는 1.5 / 2″ 유지.
  // 2026-09-13 부터 이 값은 **면적 등급의 한 변**(정사각 환산). 셀 크기는 _rangeCell 이 비율대로 계산한다.
  var RANGE_SIZES_MM = { small: [25.4, 31.75], large: [38.1, 50.8] };
  var RANGE_LABELS = { small: "Small 1-1.25\"", large: "Large 1.5-2\"", composed: "Composed" };
  var RANGE_TAGS = { small: "SMALL", large: "LARGE", composed: "COMPOSED" };   // 03_output 파일명 토큰
  // 사진 1 · 4~6개 → 1시트, 8개 → 2시트(4+4). 상품 SKU 는 1/4/8 그대로, 5·6은 시트 구성 유연성.
  var RANGE_DESIGN_COUNTS = [1, 4, 5, 6, 8];
  var RANGE_PER_SHEET = 6;           // 시트당 최대 디자인 수. 넘치면 _rangeDeal 이 균등 분할

  // ── 이름 · 데코 ──────────────────────────────────────────────
  var RANGE_MARGIN_X_MM = 3;         // 큰 이름 폭 상한 계산용 좌우 여백
  var RANGE_HERO_UNIT_MM = 16;       // 큰 레터 이름 유닛
  var RANGE_HERO_MAX_W_MM = 110;     // 큰 이름 폭 상한 — 넘으면 유닛을 낮춘다 (하한 LETTER_UNIT_MIN_MM)
  var RANGE_DECO_SIZE_MM = { small: 12.7, large: 19.05 }; // 데코 한 변 = 작은 등급 변의 절반 (2026-09-12 사용자: Small 은 0.5")

  // ── 배치 엔진 v3 (면적 등급 행 조판, 2026-09-13) ──────────────
  var RANGE_LONG_CAP_MM = { small: 50.8, large: 76.2 };  // 셀 최장변 상한. Small 2″ 는 사용자 확정, Large 3″ 은 가정(미결)
  var RANGE_MIN_PER_PHOTO = 2;       // 사진별 총수량 하한
  // 시트별 총수량 편차. 8디자인 주문의 두 시트 사이 편차는 별도 정책이다.
  var RANGE_SPREAD_MAX = 2;
  var RANGE_ROW_FILL_MIN = 0.7;      // 행의 사진 폭 합 / 쓸 수 있는 폭 하한 — 이보다 성긴 행은 조합째 버린다 (양끝 맞춤이 벌어지지 않게)
  var RANGE_ROW_FILL_RELAX = 0.5;    // 정상 규칙으로 아무 조합도 안 나오면(Large 큰 셀·전신 사진) 완화 규칙으로 다시 찾고 ⚠ 표시:
  var RANGE_MIN_PER_PHOTO_RELAX = 1; //   행 채움 하한 0.5 · 사진별 최소 1장 · 개수 차이 ≤ 3. 시트가 아예 안 나오는 것보다 낫다 — 메시지로 알린다.
  var RANGE_SPREAD_MAX_RELAX = 3;
  var RANGE_ROW_GAP_EXTRA_MAX_MM = 5; // 남는 세로 여백을 행 사이에 나눌 때 행당 상한. 나머지는 아래에 남긴다
  var RANGE_MAX_ROWS = 6;            // 군당 행 수 탐색 상한
  var RANGE_DECO_SHORTFALL_OK = 0;   // 데코가 이만큼 모자라도 사진 장수를 먼저 본다. 0 = 데코 수를 먼저 채운다
  var EPS = 0.0001;                  // pt 비교 허용 오차

  // ── Composed — 사진 6장 구성 시트 (2026-09-16 v2) ────────────────────
  // 크기 = **인치 사다리의 긴 변** (mixed.jsx `_tierBox` 와 같은 규약: 긴 변 = 인치, 비율 보존).
  // 짧은 변은 실제 **칼선 비율**로 따라온다 — 투명 캔버스 여백은 크기에 안 들어간다.
  // 배치는 **큰 것부터**: 큰 조각은 서로 멀리(분산), 나머지는 빈틈에 꼭 맞게(밀착).
  // v1 의 역할×등급 목표 면적(refAspect 0.73)은 폐기 — 세로로 긴 사진에서 긴 변이 88mm 까지 갔다.
  // 아래 숫자는 전부 튜닝 파라미터. 등급별 장수 배분은 레퍼런스 목업 실측값이다.
  var COMPOSED_KEY = "composed";
  // 사진 수 제한 없음 (2026-09-16 사용자). 시트당 최대 COMPOSED_PER_SHEET 장 — 넘치면 시트를 늘려 종류가 고르게 나눈다
  // (7장 → 4+3, 8장 → 4+4). 사진이 적은 시트는 사진당 장수 상한·같은 사진 거리 기준을 장수에 맞춰 푼다.
  var COMPOSED_PER_SHEET = 6;
  var COMPOSED_DEFAULT_SELECT = 6;         // 대화창 기본 선택 장수 (폴더에 그보다 적으면 전부). 더 골라도 된다
  var COMPOSED_DIALOG_ROWS = 12;           // 종류 확인 창 한 열의 행 수 — 넘치면 열을 늘린다 (창이 화면을 넘지 않게)
  // 주문 보드 미리보기가 쓰는 시트 body 크기 — template_cutout_v2.ait 의 info > body 실측 (2026-09-16, 142 × 175mm).
  // 시트 생성은 템플릿에서 잰 값을 쓰고, 이 값과 다르면 완료 창에 알린다 (미리보기가 틀어졌다는 뜻 — 이 값을 고칠 것).
  var COMPOSED_PREVIEW_BODY_MM = [142, 175];
  var COMPOSED_GRADES_IN = [2.5, 2, 1.5, 1.25, 1, 0.75];   // 긴 변 인치 — mixed.jsx TIER_SIZE_MM 사다리와 같은 값
  // 장수는 고정이 아니라 **면적 배분**으로 뽑는다. 고정 개수(1·1·4·2·6·10)를 그대로 쓰면 정사각에 가까운
  // 사진에서 큰 등급이 면적을 다 먹어 작은 등급이 통째로 빠진다 (하린 6장 시뮬: 24 중 11 누락).
  var COMPOSED_GRADE_SHARE = [0.15, 0.08, 0.28, 0.10, 0.19, 0.20];  // 레퍼런스 목업 실측 면적 비중
  var COMPOSED_GRADE_MAX = [1, 2, 6, 4, 10, 16];   // 등급 상한 — 쓸 수 있는 등급이 적으면 그 비중만큼 풀린다
  var COMPOSED_MIN_COPIES = 2;                     // 사진마다 최소 장수 (자리가 되는 한)
  // 장수 맞추기 (2026-12-03 사용자 "디자인당 개수가 비슷해야 … 작은 건 훨씬 많을 수 있지만") — 사진마다 pair.balance === true 로
  // 넘겼을 때만 탄다 (주문 보드 `장수 맞추기`). 안 넘기면 아래 값은 쓰이지 않고 판도 예전과 같다.
  //  · 큰 사진은 한 칸 더 작은 크기까지 — 시트가 이미 면적 예산에 차 있어, 큰 조각만 가진 사진은 작게 넣을 길이 없으면 장수가 안 늘어난다
  //    (시뮬 14시트: 2장 미만 사진 6 → 0). 직접 고른 크기 범위는 그대로 둔다.
  //  · 같은 종류끼리는 1장 차이 안 · 작은 사진(가장 큰 크기 ≤ SMALL_MAX_IN)은 큰 사진의 SMALL_TIMES 배까지.
  var COMPOSED_BALANCE_MIN_IN = { full: 1, petBody: 1, group: 1.5 };
  var COMPOSED_BALANCE_SMALL_MAX_IN = 1.5;
  var COMPOSED_BALANCE_SMALL_TIMES = 2;
  var COMPOSED_BALANCE_RAISE_MAX = 60;             // 균형 올리기 반복 상한 (안전장치 — 보통 10번 안쪽에서 끝난다)
  var COMPOSED_COPIES_MAX = 24;                    // 사진별 장수 상한으로 받을 수 있는 가장 큰 값 (넘으면 값이 잘못된 것)
  var COMPOSED_ART_BUDGET = 0.56;          // 사진 박스(테두리 제외) 합 / 쓸 수 있는 넓이
  var COMPOSED_PACK_BUDGET = 0.72;         // 셀(테두리 포함) 합 / 쓸 수 있는 넓이 — 넘으면 큰 등급부터 한 장씩 뺀다
  var COMPOSED_SPREAD_COUNT = 6;           // 앞에서 이만큼은 서로 멀리 (2.5·2·1.5…). 나머지는 빈틈 채우기
  var COMPOSED_RIM_MM = 1;                 // 흰 테두리 — 셀 = 사진 + 2×rim, 칼선 = 사진 박스.
                                           //   나중에 칼선을 rim 만큼 바깥으로 오프셋해도 이웃과 GAP 이 남는다.
  var COMPOSED_MIN_SHORT_MM = 10;          // 가독성: 짧은 변 하한 (전신·세로로 긴 컷)
  var COMPOSED_STEP_MM = 4;                // 큰 조각의 성긴 격자 후보 간격. 채움 조각은 격자를 안 쓴다
                                           //   (쓰면 후보가 4배 → ExtendScript 에서 그만큼 느리다)
  var COMPOSED_EXTRA_MAX = 8;              // 사다리를 다 놓은 뒤 남은 빈틈에 최소 등급을 이만큼까지 더
  var COMPOSED_EXTRA_MIN_CONTACT = 0.28;   // 추가 사진은 둘레의 이 비율 이상이 이웃·가장자리에 닿아야 (빈틈 채움)
  var COMPOSED_EXTRA_SAME_MIN_MM = 40;     // 추가 사진은 같은 사진과 중심 거리가 이보다 가까우면 안 넣는다 (같은 얼굴이 나란히 붙었다)
  var COMPOSED_FILL_SAME_MIN_MM = 30;      // 면적 배분(④) 조각도 — 같은 사진 옆자리밖에 없으면 그 조각은 뺀다 (필수 조각이 아니다)
  var COMPOSED_DUP_MIN_MM = 45;            // 같은 사진 중심 거리 — 이보다 가까우면 벌점
  var COMPOSED_SAMEGRADE_MM = 14;          // 같은 등급끼리 이보다 가까우면 벌점 (크기 리듬)
  var COMPOSED_WEIGHTS = { contact: 26, align: 4, dup: 4, sameGrade: 8, spreadContact: 3 };   // dup 2→4: 붙임 보상(최대 26)이 같은 사진 7mm 부족을 못 이기게
  var COMPOSED_PER_PHOTO_MAX = [1, 1, 2, 2, 3, 4];   // 한 사진이 같은 등급에 들어가는 최대 장수 (사진 6장 기준, 등급 순서 = COMPOSED_GRADES_IN)
  // 배치 선택 (2026-09-16 사용자: 주문 보드에서 배치 종류를 바꿔 보고 고른다). 크기·장수 계획은 스타일과 무관하다
  // (종류 범위·최소 장수 그대로) — 스타일은 큰 조각(분산 대상)이 끌리는 자리만 바꾼다. pull = 끌림 세기(mm 거리와 같은 눈금),
  // namePos = 이름 위치를 "자동"으로 둘 때의 자리. 실주문 8건 시뮬(2026-09-16): 위쪽·대각선은 가운데와 거의 같아 뺐다.
  var COMPOSED_STYLES = [
    { key: "center",  label: "가운데",   namePos: "left",   pull: 0 },    // 예전 배치 — 가장 큰 사진이 가운데
    { key: "sides",   label: "양옆",     namePos: "center", pull: 45 },   // 큰 사진이 좌우 기둥, 가운데는 작은 사진
    { key: "cluster", label: "모으기",   namePos: "center", pull: 0 },    // 큰 사진을 가운데에 붙여 한 덩어리 (모서리 반발 없음)
    { key: "frame",   label: "가장자리", namePos: "left",   pull: 45 },   // 큰 사진이 가장자리·모서리 (모서리 반발 없음)
    { key: "bottom",  label: "아래쪽",   namePos: "center", pull: 90 },   // 큰 사진이 아래, 이름 쪽은 작은 사진
    { key: "grid",    label: "격자",     namePos: "center", pull: 0 }     // 같은 크기 칸을 행·열로 (2026-10-18 사용자) — _composedGridLayout
  ];
  var COMPOSED_GRID_BALANCE = 0.15;        // 격자: 사진별 넓이(장수 × 크기) 차이 감점 (적은 쪽 ÷ 많은 쪽이 0 이면 −0.15 = 채움 15%p)
  var COMPOSED_GRID_TIE = 0.02;            // 격자: 점수(채움 비율)가 이만큼 안이면 같은 판으로 보고 스티커가 많은 쪽
  var COMPOSED_GRID_MID = 0.5;             // 격자: 범위 가운데 크기(기하 평균)에서 멀어지는 감점 — ln(인치 비) 평균 × 이 값 (한 칸 ≈ −0.1~0.15)
  var COMPOSED_NAME_POSITIONS = ["left", "center", "right"];
  var COMPOSED_NAME_POS_LABELS = { left: "왼쪽", center: "가운데", right: "오른쪽" };
  var COMPOSED_SHUFFLE_MAX = 999;          // 섞기 번호 상한 (0 = 섞지 않음)
  var COMPOSED_SHUFFLE_SPREAD = 10;        // 섞기: 큰 조각 자리 점수 흔들기 폭 (mm 눈금)
  var COMPOSED_SHUFFLE_FILL = 3;           // 섞기: 채움 조각 자리 점수 흔들기 폭 (붙임 보상 최대 26 눈금)
  var COMPOSED_CLUSTER_CONTACT = 6;        // 모으기: 가운데까지 거리(mm) 대비 붙임 보상
  var COMPOSED_VARIANT_TRIES = 8;          // 주문 보드 "변형" 줄 — 섞기 번호를 이만큼 돌려 보고
  var COMPOSED_VARIANT_KEEP = 3;           //   서로 다른 배치를 이만큼까지 보여 준다
  var COMPOSED_VARIANT_DROP = 2;           //   기본보다 스티커가 이보다 많이 줄면 버린다

  // ── 사진 종류 → 크기 범위 (2026-09-16 사용자 확정) ────────────────────
  // 긴 변 인치, 양끝 포함. 사진마다 자기 종류의 범위 안 등급만 쓴다 — 0.75″ 전신·2″ 얼굴처럼
  // 스티커 크기는 맞는데 얼굴이 너무 작거나 큰 경우를 막는다 (인쇄 얼굴 높이 실측이 근거).
  // 종류는 파일명 표시가 먼저 정하고(아래 COMPOSED_NAME_TYPES), 표시가 없는 사진만 Vision 으로 재서
  // 자동 판별한 뒤(사람) 확인 창에서 운영자가 고친다. 반려동물은 운영자가 고른다.
  var COMPOSED_SHOT_TYPES = [
    { key: "face",    label: "얼굴",          minIn: 0.75, maxIn: 1.5 },
    { key: "upper",   label: "상반신",        minIn: 1,    maxIn: 2 },
    { key: "full",    label: "전신",          minIn: 1.25, maxIn: 2.5 },   // 1.5 → 1.25 (2026-09-16 사용자) — 1.5″ 에 몰려 같은 크기 인물만 늘어섰다
    { key: "group",   label: "커플·단체",     minIn: 2,    maxIn: 2.5 },
    { key: "petFace", label: "반려동물 얼굴", minIn: 0.75, maxIn: 1.25 },
    { key: "petBody", label: "반려동물 전신", minIn: 1.25, maxIn: 2.5 }
  ];
  var COMPOSED_TYPE_NONE = "none";          // 미분류 = 범위 제한 없음 (자동 판별이 안 됐고 운영자도 안 골랐을 때)
  // 파일명 끝 크기 표시 → 종류 (2026-09-16 사용자). 표시는 누끼 저장 때 스튜디오가 사진을 보고 붙인다
  // (저장 플러그인 버튼 SML 얼굴 · MED 상반신 · BIG 전신). 표시가 있으면 그대로 쓰고 측정·확인 창을 건너뛴다.
  // 옛 6티어 표시는 mixed.jsx TIER_TO_BUCKET 과 같은 묶음으로 읽고, FAM 은 커플·단체.
  // 옛 Package 주문 폴더의 표시는 고객이 3칸에 나눠 올린 값이라 종류와 다를 수 있다 — 틀리면 파일명 표시를 고친다.
  var COMPOSED_NAME_TOKEN_RE = /_(BIG|MED|SML|FAM|XXL|XL|XS|S|M|L)$/i;
  var COMPOSED_NAME_TYPES = {
    SML: "face", XS: "face", S: "face",
    MED: "upper", M: "upper", L: "upper",
    BIG: "full", XL: "full", XXL: "full",
    FAM: "group"
  };
  // 자동 판별 기준 — 얼굴 높이 ÷ 칼선 높이. 실주문 사람 사진 24장 전부 맞게 갈린 값 (얼굴 53~66% · 상반신 21~39% · 전신 7~19%).
  var COMPOSED_TYPE_FACE_MIN = 0.40;
  var COMPOSED_TYPE_UPPER_MIN = 0.20;
  var COMPOSED_TYPE_GROUP_PEOPLE = 2;       // 얼굴 수·사람 박스 수 중 큰 값이 이 이상이면 커플·단체
  // 얼굴 측정 앱 (scripts/face_probe/README.md). Illustrator 는 셸을 못 부르므로 File.execute() 로 띄우고 결과 파일을 기다린다.
  var COMPOSED_FACE_PROBE_APP = "scripts/face_probe/EverstoryFaceProbe.app";
  var COMPOSED_FACE_PROBE_TIMEOUT_MS = 15000;
  var COMPOSED_FACE_CACHE_FORMAT = "EVFACE1";
  var COMPOSED_FACE_CACHE_EXT = ".evface";  // _cutcache 안, .evcut 옆. 측정값 + 운영자가 확정한 종류
  var COMPOSED_DECO_SIZES_MM = [12.7, 10];   // 데코 **그림** 크기 (정사각 mm) — 박스 = 그림 + 2×여백 (레트로는 여백 0 이라 같다)
  // 버블 데코 그림 (2026-09-17 사용자 "아이콘이 너무 작다, 20% 키우자"): 예전 10.7·8 의 1.2배 + 가운데 칸은 예전 큰 값.
  // 가운데 칸이 없으면 큰 칸(12.84)이 안 들어가는 자리가 전부 제일 작은 칸으로 떨어진다 (실측: 평균 11.14 → 11.39mm).
  var COMPOSED_DECO_ART_V2_MM = [12.84, 10.7, 9.6];
  var COMPOSED_DECO_MAX = 6;               // 스티커 이름이 있을 때만 (range 규약) · 말풍선 포함 · 빈틈이 없으면 덜 넣는다
  var COMPOSED_DECO_NEAR_MM = 4.5;         // 데코는 스티커 가장자리에서 이 거리 안 = 빈틈에만
  var COMPOSED_DECO_SPACING_MM = 22;       // 데코끼리(말풍선 포함) 중심 최소 거리
  var COMPOSED_DECO_GRID_MM = 4;
  // 말풍선 (2026-09-17 사용자) — 글씨 두들은 데코 칸(12.7mm)에서 글씨가 2mm 안팎이라 안 읽혀서 따로 자리를 잡는다:
  // 사다리 사진 뒤 · 빈틈 추가 사진 앞, 시트당 COMPOSED_BUBBLE_MAX 개까지 (데코 COMPOSED_DECO_MAX 개 안에서).
  // 크기 = 그림의 긴 변 — 앞 크기가 들어갈 자리가 없으면 다음 크기. 박스 비율 = 그 말풍선 그림 비율 (스타일 표 bubbleAspect).
  var COMPOSED_BUBBLE_MAX = 2;
  var COMPOSED_BUBBLE_SIZES_MM = [22, 19];
  var COMPOSED_BUBBLE_SPACING_MM = 45;     // 말풍선끼리 중심 최소 거리
  // 작은 이름 (2026-09-23 사용자 — 코드에선 name2 · "두 번째 이름"): 첫 이름과 같은 알파벳을 **붙인 글자**로 한 장 더
  // (이름 전체 칼선 하나). 사용자 "떨어진 글씨가 메인이고, 붙은 글씨는 보조" — 두 스타일 모두 첫 이름 = 떨어진 글자
  // (스타일 표: 레트로 16mm · 버블 12.5mm), 작은 이름 = 붙인 글자 10mm ("10mm 는 붙은 글자, 15mm 는 떨어진 글자" —
  // 버블은 2026-10-20 12.5mm 로 줄였다, 스타일 표 주석).
  // 주문 보드에서 넣고 뺀다 (options.smallName === false → _composedHero 가 스펙에 싣는다). 자리 = 시트 아래, 첫 이름 반대쪽.
  var COMPOSED_NAME2_JOIN_UNIT_MM = 10;
  var COMPOSED_NAME2_JOIN_GAP = -0.03;       // 붙인 글자 — 글자 틀 겹침 (유닛 비율, 예전 버블 첫 이름과 같다)
  var COMPOSED_NAME2_JOIN_LINE_GAP = 0.1;    // 붙인 글자 두 줄 사이 (유닛 비율, 예전 버블 첫 이름과 같다)
  // 리본 띠 (2026-11-27 사용자 — 크리스마스 캐릭터 상품, 문구 시안 "C 리본 띠"): 큰 사진 스티커 아래에 글씨가 든 리본을 두른다.
  // 주문 보드에서 고른다 (options.ribbon = 키, 없으면 안 두른다 · 대화창 실행은 없음). 배치 엔진은 그대로 —
  // 리본·흰 판은 **칼선 박스 안**(아래 끝, 좌우 꽉)에만 그려서 칼선 박스 = 셀 계약(출력 검사)이 안 바뀐다.
  // 칼선 = 원래 칼선 ∪ 흰 판. 그림 = templates/<lib> 의 그룹 (scripts/art_library/build_ribbon_art.jsx), aspect = 그림 폭 / 높이.
  var COMPOSED_RIBBONS = [
    { key: "merry", label: "Merry Christmas", lib: "ribbon_art_v1.ai", group: "RIBBON MERRY", art: "RIBBON_MERRY", aspect: 176 / 57 }
  ];
  var COMPOSED_RIBBON_MIN_IN = 1.5;        // 등급(긴 변 인치)이 이보다 작은 스티커엔 안 두른다 — 글씨가 안 읽힌다
  // 가장자리 0 = 리본이 칼선 박스에 닿는다 — Composed 칼선은 사진 윤곽 그대로이고 흰 테두리는 운영자가 마지막에 칼선을
  // 바깥으로 오프셋해 만든다 (완료 창 안내). 리본만 안쪽으로 들이면 오프셋 뒤 리본 둘레만 테두리가 두 배가 된다 (11-27 실측).
  var COMPOSED_RIBBON_EDGE_MM = 0;         // 리본 그림 ↔ 칼선 박스 가장자리 (좌·우·아래)
  var COMPOSED_RIBBON_MAX_H = 0.24;        // 리본 그림 높이 상한 (칼선 박스 높이 대비) — 가로로 넓은 사진에서 리본이 사진을 덮지 않게
  var COMPOSED_RIBBON_RADIUS_MM = 0;       // 흰 판 모서리 (0 = 각진 사각 — 오프셋하면 둥글어진다)
  var COMPOSED_CUT_REL_MIN = 0.2;          // 칼선 캐시 relW/relH 가 이보다 작으면 손상으로 본다
  var COMPOSED_FIT_TOL_MM = 0.05;          // 출력 검사: 실제 칼선 박스 = 계획 셀 허용 오차
  // 자리 직접 넘기기 (2026-12-03, 마스터 보드 P0) — 주문 보드가 스티커마다 자리·크기를 넘기면 엔진을 다시 돌리지 않고 그대로 그린다.
  var COMPOSED_MANUAL_SIZE_TOL_MM = 0.3;   // 받은 셀 ↔ 실제 칼선으로 다시 잰 셀. 이 안이면 받은 셀 그대로 (칼선을 셀 안에 맞춘다)
  var COMPOSED_MANUAL_PHOTOS_MAX = 80;     // 시트 한 장의 사진 스티커 상한 (이상한 요청을 끊는다)
  var COMPOSED_MANUAL_DECOS_MAX = 24;
  // 칼선 윤곽으로 간격 재기 (2026-12-03 사용자 "이미지들이 다 사각형으로 잡혀서 공간이 너무 남아") — 받은 판(손 편집)에서만.
  // 박스끼리 간격이 모자라도 **실제 칼선 윤곽끼리** 간격(= 간격 + 양쪽 흰 테두리)이 남으면 통과시킨다. 윤곽은 .evcut 의 칼선 경로
  // (Illustrator 가 그릴 그 경로)에서 온다 — 캐시가 없는 사진은 윤곽이 없어 예전처럼 박스로 본다. 엔진 배치(_packComposed)는 그대로.
  var COMPOSED_OUTLINE_STEPS = 6;          // 곡선 한 마디를 직선 몇 토막으로 펴는가
  var COMPOSED_OUTLINE_TOL = 0.0008;       // 윤곽 단순화 허용 오차 (칼선 박스 대비) — 2.5″ 스티커에서 0.05mm
  // 주문 보드 쪽 여유: 보드와 Illustrator 가 윤곽을 따로 단순화해 최대 4 × 0.05mm 달라질 수 있다 → 보드가 통과시킨 판은
  // Illustrator 검사(여유 0)와 출력 검사(실제 경로)를 반드시 통과한다.
  var COMPOSED_OUTLINE_SAFETY_MM = 0.3;
  var COMPOSED_OUTLINE_AUDIT_TOL_MM = 0.05;  // 출력 검사 — 실제 칼선 경로끼리 잰 거리의 허용 오차
  // 자동 배치 맞물림 (2026-12-04 사용자 "응, 시작" — 사각형 배치라 시트가 60% 남짓만 찼다). 사진에 칼선 윤곽(pair.outline)이 실려 오면
  // 엔진 배치(_packComposed)도 윤곽끼리 간격(= 간격 + 양쪽 흰 테두리 + 보드 여유)으로 자리를 찾는다 — 박스가 겹쳐도 된다.
  // 윤곽은 띠(행·열)마다 양 끝만 보는 껍질로 잰다 (띠 안의 오목한 틈은 메운다 — 보수적이라 보드·Illustrator 검사를 늘 통과한다).
  // 윤곽이 없는 사진(Illustrator 대화창 실행 · 칼선 캐시 없는 사진)은 예전 박스 그대로.
  var COMPOSED_NEST_BAND_MM = 0.5;         // 띠 두께
  // 칼선 캐시가 아직 없는 사진(새 주문의 첫 만들기) — 보드가 실루엣(_sil.png)에서 윤곽을 어림한다 (_composedMaskOutline).
  var COMPOSED_EST_ALPHA = 24;             // 이보다 진한 알파 = 칼선 안 (estimateFromSil 과 같은 문턱)
  var COMPOSED_EST_TOL_PX = 1;             // 어림 윤곽 단순화 허용 오차 (픽셀 — 칼선 윤곽의 COMPOSED_OUTLINE_TOL 보다 작으면 그 값)
  // 어림 윤곽에 더 두는 여유 (사진 긴 변 대비). 실루엣 원본 해상도로 따면 실제 칼선이 어림 밖으로 나간 거리가 긴 변의 1.3% 이하였다
  // (시험 사진 27장, 12-04 — 머리카락 가닥). 480px 로 줄여 따면 4% 까지 벌어져서 보드는 원본 해상도로 딴다.
  var COMPOSED_EST_PAD_REL = 0.015;
  var COMPOSED_NEST_AREA_KEEP = 0.3;       // 장수 계획: 칼선 박스 중 윤곽 밖 넓이의 이만큼을 맞물림으로 되찾는다고 본다 — 시뮬 80판(12-04):
                                           //   0 = +14% · 0.3 = +16% · 0.5 = +19% 스티커, 0.5 는 다시 돌리기가 늘어 2배 느리고 장수 차가 벌어졌다

  // ── 헤더 · 칼선 여백 (mixed.jsx 와 동일) ────────────────────
  var MATERIAL_OPTIONS = ["White Matte", "Translucent", "Silver", "Gold"];
  var CUT_MARGIN_OPTIONS = ["0mm", "0.5mm", "1mm", "2mm"];
  var CUT_MARGIN_VALUES = [0, 0.5, 1, 2];
  var CUT_MARGIN_DEFAULT_INDEX = 0;

  // ── 칼선 디스크 캐시 (mixed.jsx 와 **반드시 동일** — 다르면 .evcut 을 공유하지 못한다) ──
  var CUT_CACHE_FORMAT = "EVCUT1";
  var CUT_CACHE_DIRNAME = "_cutcache";
  var TRACE_OPTS = {
    threshold: 230,
    pathFidelity: 10,
    cornerFidelity: 10,
    minimumArea: 250,
    cornerAngle: 20,
    ignoreWhite: true,
    snapCurveToLines: false
  };

  // ══ 이름 스티커 + 데코 (Everstory_mixed.jsx 2026-09-12 에서 그대로 복사) ═══════
  // 고칠 일이 있으면 mixed.jsx 를 먼저 고치고 여기로 복사한다. 상수는 메인 플로우 위.
  var LETTER_UNIT_MM = 9.5;
  var LETTER_GAP_RATIO = 0.35;
  var LETTER_UNIT_MIN_MM = 5;
  var LETTER_ART_LIB_NAME = "alphabet_art_v1.ai";
  var LETTER_ART_RE = /^[A-Za-z]+$/;
  var LETTER_ART_METRICS = {
    A: { aw: 0.8787, cap: 0.7691, gw: 0.6200, bl: 0.8440, lsb: 0.0966, rsb: 0.1621 },
    B: { aw: 0.8428, cap: 0.6679, gw: 0.5094, bl: 0.8366, lsb: 0.1670, rsb: 0.1664 },
    C: { aw: 0.9171, cap: 0.6839, gw: 0.5786, bl: 0.8424, lsb: 0.1705, rsb: 0.1680 },
    D: { aw: 0.6234, cap: 0.6765, gw: 0.3617, bl: 0.8173, lsb: 0.0909, rsb: 0.1708 },
    E: { aw: 0.7360, cap: 0.6904, gw: 0.4115, bl: 0.8605, lsb: 0.1663, rsb: 0.1581 },
    F: { aw: 0.7931, cap: 0.7881, gw: 0.5907, bl: 0.8962, lsb: 0.1006, rsb: 0.1018 },
    G: { aw: 0.7597, cap: 0.7303, gw: 0.5760, bl: 0.8726, lsb: 0.1312, rsb: 0.0525 },
    H: { aw: 0.8686, cap: 0.6944, gw: 0.5507, bl: 0.8524, lsb: 0.1487, rsb: 0.1692 },
    I: { aw: 0.5923, cap: 0.7293, gw: 0.3410, bl: 0.8685, lsb: 0.1176, rsb: 0.1337 },
    J: { aw: 0.7378, cap: 0.8099, gw: 0.5442, bl: 0.8976, lsb: 0.1051, rsb: 0.0886 },
    K: { aw: 0.7029, cap: 0.6872, gw: 0.5156, bl: 0.8531, lsb: 0.0997, rsb: 0.0876 },
    L: { aw: 0.7597, cap: 0.7098, gw: 0.4650, bl: 0.8414, lsb: 0.1735, rsb: 0.1212 },
    M: { aw: 0.9359, cap: 0.6584, gw: 0.6926, bl: 0.8429, lsb: 0.1274, rsb: 0.1160 },
    N: { aw: 0.7556, cap: 0.6889, gw: 0.5387, bl: 0.8961, lsb: 0.1262, rsb: 0.0908 },
    O: { aw: 0.8033, cap: 0.7729, gw: 0.5921, bl: 0.8925, lsb: 0.1105, rsb: 0.1008 },
    P: { aw: 0.7326, cap: 0.7459, gw: 0.5099, bl: 0.8878, lsb: 0.1216, rsb: 0.1011 },
    Q: { aw: 0.7696, cap: 0.7884, gw: 0.4992, bl: 0.9026, lsb: 0.1281, rsb: 0.1422 },
    R: { aw: 0.7638, cap: 0.7192, gw: 0.5311, bl: 0.8677, lsb: 0.1223, rsb: 0.1104 },
    S: { aw: 0.7625, cap: 0.7351, gw: 0.5007, bl: 0.8806, lsb: 0.1284, rsb: 0.1334 },
    T: { aw: 0.8052, cap: 0.7590, gw: 0.5282, bl: 0.8878, lsb: 0.1410, rsb: 0.1361 },
    U: { aw: 0.7453, cap: 0.6730, gw: 0.4650, bl: 0.8582, lsb: 0.1259, rsb: 0.1544 },
    V: { aw: 0.9265, cap: 0.8537, gw: 0.7878, bl: 0.9253, lsb: 0.0709, rsb: 0.0678 },
    W: { aw: 0.9351, cap: 0.7014, gw: 0.7041, bl: 0.8545, lsb: 0.1222, rsb: 0.1089 },
    X: { aw: 0.7318, cap: 0.7948, gw: 0.5504, bl: 0.9030, lsb: 0.0908, rsb: 0.0906 },
    Y: { aw: 0.7594, cap: 0.7318, gw: 0.5473, bl: 0.8647, lsb: 0.1047, rsb: 0.1074 },
    Z: { aw: 0.8740, cap: 0.7857, gw: 0.6279, bl: 0.8934, lsb: 0.1231, rsb: 0.1230 }
  };
  var DECO_ART_LIB_NAME = "deco_art_v1.ai";
  var DECO_EXTRA = 2;
  var DECO_ORDER = [
    "HEART", "FLOWER", "STAR", "CAMERA", "BOW", "BONE",
    "CHERRY", "SMILE", "RAINBOW", "CUPCAKE", "GIFT", "CLOUD"
  ];
  // 레트로 말풍선 (2026-09-17) — scripts/art_library/build_retro_bubbles.jsx 가 deco_art_v1.ai 에 그린다.
  // 분홍 바탕 둘(YAY · WOW)이 한 시트에 같이 나오지 않게 떨어뜨린 순서.
  var DECO_BUBBLES_V1 = ["YAY", "BESTDAY", "XOXO", "WOW", "MYFAVE", "YOUME"];
  // 말풍선 그림 비율 = 라이브러리 그룹 geometricBounds 폭 ÷ 높이 (도구가 다시 재서 이 표와 비교한다).
  var DECO_BUBBLE_ASPECT_V1 = {
    YAY: 1.3063,
    BESTDAY: 1.3063,
    XOXO: 1.2840,
    WOW: 1.2840,
    MYFAVE: 1.3063,
    YOUME: 1.2840
  };

  // ── 이름 스타일 (2026-09-17 사용자: 주문 보드에서 두 스타일 중 고른다) ─────────────────
  // retro  = alphabet_art_v1 + deco_art_v1. 글자마다 따로 떼는 스티커 — 예전 그대로이고 대화창 실행도 이것.
  // bubble = alphabet_art_v2 (shopify_assets "알파벳 샘플_6") + deco_art_v2 ("sticker sample 4").
  //          첫 이름 = 레트로처럼 글자마다 떼는 스티커 (2026-09-23 사용자 "떨어진 글씨가 메인"), 작은 이름 = 글자를 살짝
  //          겹쳐 쓰고 이름 전체 윤곽을 합친 **통짜 스티커** (칼선 = 글자 윤곽, 여백 0 — 2026-09-22) —
  //          레퍼런스 assets/style_refs/2026-09-11_bubble-alphabet_names.png. 데코 두들 그림엔 흰 테두리(SIL)가 들어 있지만
  //          칼선은 그림 윤곽에서 딴다 (decoBorder — 여백 0, 2026-09-22).
  // bubble 글자는 모두 **같은 배율**로 줄인다 (그린 크기 차이를 살린다): 틀 높이 = capPt × fh,
  // fh = 그 글자 틀 높이 ÷ 기준 높이 (몸통 높이 중앙값 198.3pt). aw = 틀 폭 ÷ 틀 높이, bl = 틀 위 → 몸통 바닥(글자 바닥선) ÷ 틀 높이.
  // 옆 장식(V 왼쪽 선 · C 오른쪽 선 · Z 별)은 라이브러리에서 SIDE L / SIDE R 묶음이고 **줄의 맨 앞 / 맨 끝 글자만** 쓴다 —
  // 이름 가운데에 오면 글자 사이가 벌어진다. core = 옆 장식을 뺀 틀, L / R = 그 장식을 넣은 틀.
  // 라이브러리를 다시 만들면 이 표도 다시 잰다 (틀 = 그룹 geometricBounds, 몸통 = 그룹 안 BODY).
  var LETTER_ART_METRICS_V2 = {
    A: { core: { aw: 0.8055, bl: 0.9949, fh: 0.9979 } },
    B: { core: { aw: 0.6959, bl: 0.9951, fh: 1.0211 } },
    C: { core: { aw: 0.8010, bl: 0.9946, fh: 0.9415 }, R: { aw: 0.7704, bl: 0.9951, fh: 1.0232 } },
    D: { core: { aw: 0.7619, bl: 0.9951, fh: 1.0267 } },
    E: { core: { aw: 0.6728, bl: 0.9951, fh: 1.0230 } },
    F: { core: { aw: 0.6362, bl: 0.9951, fh: 1.0288 } },
    G: { core: { aw: 0.8030, bl: 0.9951, fh: 1.0357 } },
    H: { core: { aw: 0.7349, bl: 0.9949, fh: 0.9920 } },
    I: { core: { aw: 0.3514, bl: 0.9954, fh: 1.0874 } },
    J: { core: { aw: 0.7148, bl: 0.9951, fh: 1.0306 } },
    K: { core: { aw: 0.7895, bl: 0.9948, fh: 0.9767 } },
    L: { core: { aw: 0.6491, bl: 0.9949, fh: 0.9906 } },
    M: { core: { aw: 0.9555, bl: 0.9948, fh: 0.9662 } },
    N: { core: { aw: 0.8018, bl: 0.9950, fh: 1.0024 } },
    O: { core: { aw: 0.8867, bl: 0.9947, fh: 0.9536 } },
    P: { core: { aw: 0.7008, bl: 0.9949, fh: 0.9959 } },
    Q: { core: { aw: 0.8354, bl: 0.9950, fh: 1.0070 } },
    R: { core: { aw: 0.7092, bl: 0.9951, fh: 1.0320 } },
    S: { core: { aw: 0.6777, bl: 0.9951, fh: 1.0369 } },
    T: { core: { aw: 0.7490, bl: 0.9950, fh: 1.0052 } },
    U: { core: { aw: 0.8612, bl: 0.9947, fh: 0.9596 } },
    V: { core: { aw: 0.8885, bl: 0.9947, fh: 0.9523 }, L: { aw: 1.0408, bl: 0.9947, fh: 0.9523 } },
    W: { core: { aw: 1.1434, bl: 0.9944, fh: 0.8983 } },
    X: { core: { aw: 0.9262, bl: 0.9949, fh: 0.9885 } },
    Y: { core: { aw: 0.8033, bl: 0.9950, fh: 1.0136 } },
    Z: { core: { aw: 0.8763, bl: 0.9948, fh: 0.9652 }, R: { aw: 1.2442, bl: 0.9948, fh: 0.9778 } }
  };
  // 버블 글자 색 (2026-09-17 사용자 — 레퍼런스처럼 자리마다 색을 돌린다). 글자마다 칠할 수 있는 색이고 첫 색 = 라이브러리 원래
  // 그룹('LTR A'), 나머지 = 바탕(FACE)만 그 색으로 바꾼 그룹('LTR A PINK'). 글자 안 장식과 같은 색은 없다 — A 는 노란 하트가 있어
  // 노랑이 없고, N(하늘 줄무늬)·O·Q(흰 속구멍)·D(흰 꽃)는 흰색이 없다. 라이브러리를 다시 만들면 도구가 이 표도 다시 만들어 비교한다.
  var LETTER_ART_PAINTS_V2 = {
    A: ["WHITE", "PINK", "SKY"],
    B: ["YELLOW", "WHITE", "PINK", "SKY"],
    C: ["WHITE", "PINK", "YELLOW", "SKY"],
    D: ["SKY", "PINK"],
    E: ["WHITE", "PINK", "YELLOW", "SKY"],
    F: ["PINK", "WHITE", "YELLOW", "SKY"],
    G: ["WHITE", "PINK", "YELLOW", "SKY"],
    H: ["WHITE", "PINK", "YELLOW", "SKY"],
    I: ["YELLOW", "WHITE", "SKY"],
    J: ["WHITE", "PINK", "YELLOW", "SKY"],
    K: ["PINK", "WHITE", "YELLOW", "SKY"],
    L: ["WHITE", "PINK", "YELLOW", "SKY"],
    M: ["YELLOW", "WHITE", "PINK", "SKY"],
    N: ["SKY", "PINK", "YELLOW"],
    O: ["PINK", "YELLOW", "SKY"],
    P: ["WHITE", "PINK", "SKY"],
    Q: ["YELLOW", "PINK", "SKY"],
    R: ["WHITE", "PINK", "YELLOW", "SKY"],
    S: ["SKY", "WHITE", "PINK", "YELLOW"],
    T: ["WHITE", "PINK", "YELLOW", "SKY"],
    U: ["YELLOW", "WHITE", "PINK", "SKY"],
    V: ["WHITE", "PINK", "YELLOW", "SKY"],
    W: ["SKY", "WHITE", "PINK", "YELLOW"],
    X: ["WHITE", "PINK", "YELLOW", "SKY"],
    Y: ["YELLOW", "WHITE", "PINK", "SKY"],
    Z: ["PINK", "WHITE", "SKY"]
  };
  // 이름 글자는 자리 순서대로 이 순서를 돈다 — 그 글자에 없는 색 · 바로 앞 글자와 같은 색은 건너뛴다 (줄이 바뀌어도 이어서 돈다).
  // 흰색이 대략 세 칸에 하나 = 레퍼런스(assets/style_refs/2026-09-11_bubble-alphabet_names.png) 비율. 흔한 이름 102개 시뮬:
  // 흰 글자 56% → 38%, 옆 글자끼리 같은 색 185곳 → 0 (2026-09-17).
  var LETTER_PAINT_CYCLE_V2 = ["WHITE", "PINK", "YELLOW", "WHITE", "SKY", "PINK", "WHITE", "YELLOW", "SKY"];
  // 두들 27종 중 작은 데코로 쓰는 것 (시트마다 이름 자리부터). 뺀 것 — LOVE(<3)·LUCKY 는 글자뿐이라 작으면 안 읽히고,
  // SPARKLES·DOTS·BURSTPINK·BURSTGOLD·SWOOSH·ARROW 는 조각·긴 선이라 정사각 칸에서 너무 작아진다 (라이브러리에는 있다).
  // 글씨 말풍선은 작은 칸에 넣지 않고 DECO_BUBBLES_V2 로 따로 큰 자리에 넣는다 (2026-09-17).
  // CLOUD 는 뺐다 (2026-09-17 사용자 "뭔지 알기 힘들다") — 구름 안 얼굴이 90도 누워 있어 작게 놓으면 안 읽힌다.
  // 라이브러리(deco_art_v2.ai)에는 그대로 있다. 다시 쓰려면 이 목록에 넣으면 된다.
  var DECO_ORDER_V2 = [
    "SMILE", "HEART", "DAISY", "CHERRY", "STAR", "BOW", "CLOVER",
    "SUN", "FLOWER", "SPARKLE", "BOLT", "MINIHEART"
  ];
  // FOREVER 는 뺐다 (2026-09-17 사용자) — 하트 안 "forever >l" 이 작게 놓으면 안 읽힌다. 비율표에는 남는다 (도구가 재는 표라 목록과 별개).
  var DECO_BUBBLES_V2 = ["YAY", "BESTDAY", "YOUME", "MYFAVE", "XOXO"];
  // 흰 테두리(SIL)까지 포함한 비율 — build_bubble_style.jsx 가 다시 재서 비교한다.
  var DECO_BUBBLE_ASPECT_V2 = {
    YAY: 1.1945,
    BESTDAY: 1.1391,
    FOREVER: 1.1186,
    YOUME: 1.1190,
    MYFAVE: 1.3748,
    XOXO: 1.6276
  };
  // 스타일 표 = 첫 이름(큰 이름). unitMm = 한 줄 높이. gap · lineGap · halo = 한 줄 높이 비율.
  // 2026-09-23 사용자 "떨어진 글씨가 메인": 두 스타일 모두 첫 이름은 떨어진 글자(글자마다 칼선) — bubble 도 retro 간격 ·
  // 12.5mm · 옆 장식 없음(coreOnly) · joined false. 예전 bubble 첫 이름(붙인 글자 · 겹침 −0.03 ·
  // 줄 사이 0.1 · 옆 장식)은 이제 작은 이름이다 (COMPOSED_NAME2_JOIN_*, _composedName2Spec).
  // bubble 유닛 12.5mm (2026-10-20 사용자 — 15mm 였을 때 레트로보다 커 보였다): retro 는 글자가 색 바탕 모양 안에 들어 있어
  //   16mm 유닛에서 글자 몸통이 11.3mm, bubble 은 글자가 조각 전체라 15mm 면 몸통 13.8mm(+22%). 12.5mm = 몸통 11.5mm 로 맞춘다
  //   (OLIVIA 기준 — 유닛 ÷ 높이 계수 = 몸통, _letterArtWCoef). 조각 높이는 레트로보다 작아진다 (11–12.5mm).
  // halo = 이름 전체 흰 테두리 (인쇄 + 칼선). bubble 은 0 — 칼선 = 글자 윤곽 (2026-09-22 사용자: 1.04mm 테두리가 미리 들어가 있어
  // 마지막 오프셋과 겹쳐 두 배가 됐다). rimBox = 칼선 여백만큼 이름 박스를 넓히고 데코·말풍선은 박스 안쪽으로 줄여 그린다 —
  // 나중에 칼선을 여백만큼 바깥으로 오프셋해도 이웃 사진 칼선과 간격이 남게 (retro 는 예전 배치를 지키려고 끈 채로 둔다).
  // 데코 박스 자체는 retro 와 같은 크기 (12.7 / 10mm) — 키웠더니 빈틈에 들어가는 데코가 평균 5.4 → 3.9개로 줄었다.
  // paints / paintCycle = 글자 색 돌리기 (없으면 라이브러리 원래 색 그대로 — retro).
  // bubbleOrder / bubbleAspect = 말풍선 모양 순서 · 그림 비율 (COMPOSED_BUBBLE_MAX 참고).
  // decoBorder = 데코 라이브러리의 'SIL' 이 그림 둘레 흰 테두리(칼선 여백)다 → 인쇄에서 빼고 칼선은 그림 윤곽에서 딴다 (여백 0,
  //   2026-09-22 사용자: 이름처럼 스티커도). bubble 두들은 최대 변의 5.4~9.7% 테두리였다. retro 는 여백이 이미 0 —
  //   레트로 말풍선의 SIL 은 인쇄되는 검정 바깥 테두리라 그대로 칼선이다.
  var COMPOSED_NAME_STYLES = [
    { key: "retro", label: "레트로", whole: false, letterLib: LETTER_ART_LIB_NAME, decoLib: DECO_ART_LIB_NAME,
      metrics: LETTER_ART_METRICS, decoOrder: DECO_ORDER, bubbleOrder: DECO_BUBBLES_V1, bubbleAspect: DECO_BUBBLE_ASPECT_V1,
      unitMm: RANGE_HERO_UNIT_MM, gap: LETTER_GAP_RATIO, lineGap: LETTER_GAP_RATIO, halo: 0, rimBox: false, decoArt: null,
      decoBorder: false, paints: null, paintCycle: null },
    { key: "bubble", label: "버블", whole: true, letterLib: "alphabet_art_v2.ai", decoLib: "deco_art_v2.ai",
      metrics: LETTER_ART_METRICS_V2, decoOrder: DECO_ORDER_V2, bubbleOrder: DECO_BUBBLES_V2, bubbleAspect: DECO_BUBBLE_ASPECT_V2,
      unitMm: 12.5, gap: LETTER_GAP_RATIO, lineGap: LETTER_GAP_RATIO, joined: false, coreOnly: true,
      halo: 0, rimBox: true, decoArt: COMPOSED_DECO_ART_V2_MM,
      decoBorder: true, paints: LETTER_ART_PAINTS_V2, paintCycle: LETTER_PAINT_CYCLE_V2 }
  ];
  var ART_LIB_DOCS = {};                   // 라이브러리 파일 이름 → 이번 실행에서 열어 둔 문서 (_closeArtLibs 가 닫는다)
  var ART_LIB_KEEP = {};                   // 실행 전부터 열려 있던 라이브러리 (운영자가 고치는 중일 수 있다 — 닫지 않는다)

  // ═════════════════════════════════════════════════════════
  //  MAIN FLOW  (var 상수는 전부 이 위에 — ExtendScript 는 함수만 호이스팅한다)
  // ═════════════════════════════════════════════════════════

  var testConfig = $.global.__EVERSTORY_RANGE_TEST__;

  // 주문 보드가 넣는 실행 인자. consume-once (mixed.jsx 와 같은 이유).
  var launchConfig = $.global.__EVERSTORY_LAUNCH__;
  $.global.__EVERSTORY_LAUNCH__ = undefined;

  var inputFolder;
  if (testConfig && testConfig.inputFolder) {
    inputFolder = new Folder(testConfig.inputFolder);
  } else if (launchConfig && launchConfig.inputFolder &&
             (new Folder(launchConfig.inputFolder)).exists) {
    inputFolder = new Folder(launchConfig.inputFolder);
  } else {
    inputFolder = Folder.selectDialog("02_cutout 폴더 선택 (_clean.psd + _sil.png 페어)");
  }
  if (!inputFolder) return;

  var pairs = _collectPairs(inputFolder);
  if (pairs.length === 0) {
    alert("선택한 폴더에 _clean.psd + _sil.png 페어가 없습니다.");
    return;
  }

  var options;
  if (testConfig && testConfig.options) {
    options = testConfig.options;
  } else if (launchConfig && launchConfig.composed) {
    // 주문 보드 미리보기의 "Illustrator 에서 만들기" — 대화창 없이 미리보기에서 고른 그대로 만든다.
    var launched = _composedLaunchOptions(launchConfig.composed, pairs);
    if (launched.error) {
      if (testConfig) { testConfig.lastMessage = launched.error; } else { alert(launched.error); }
      return;
    }
    options = launched.options;
  } else {
    options = _showDialog(pairs, _deriveDefaultCustomerName(inputFolder));
  }
  if (!options) return;

  // Composed(사진 6장 구성 시트) 는 흐름이 다르다 — **칼선을 배치보다 먼저** 준비한다.
  // 아래 Small/Large 경로(시트 계획·루프·메시지) 는 그대로 둔다.
  if (options.range === COMPOSED_KEY) {
    _runComposed(inputFolder, pairs, options, testConfig);
    return;
  }

  if (!RANGE_SIZES_MM[options.range]) {
    alert("알 수 없는 범위: " + options.range);
    return;
  }

  var templateFile = _resolveTemplate();
  if (!templateFile || !templateFile.exists) {
    alert("template_cutout_v2.ait를 찾을 수 없습니다.");
    return;
  }

  var padXPt = BODY_PADDING_X_MM * MM_TO_PT;
  var padYPt = BODY_PADDING_Y_MM * MM_TO_PT;
  var gapPt = GAP_DEFAULT_MM * MM_TO_PT;
  var cutMarginPt = (options.cutMarginMm || 0) * MM_TO_PT;

  var layoutPairs = (options.selectedPairs && options.selectedPairs.length > 0) ?
    options.selectedPairs : pairs;
  if (!_isAllowedDesignCount(layoutPairs.length)) {
    alert("Small/Large 는 사진 1 · 4 · 8개만 받습니다 (지금 " + layoutPairs.length + "개). 사진을 자동으로 빼지 않습니다.");
    return;
  }
  for (var ma = 0; ma < layoutPairs.length; ma++) {
    try { _measurePairAspect(layoutPairs[ma]); }
    catch (eAsp) { layoutPairs[ma].aspect = 1; }
  }

  var sheetPlan = _rangeDeal(layoutPairs);
  var stamp = _timestamp();
  var sheetOutputs = [];
  var ctxError = null;

  for (var sIdx = 0; sIdx < sheetPlan.length; sIdx++) {
    var sctx = _openSheetContext(templateFile, padXPt, padYPt);
    if (sctx.error) { ctxError = sctx.error; break; }
    try {
      sheetOutputs.push(_produceRangeSheet(sctx, sheetPlan[sIdx], options, sIdx, sheetPlan.length,
        gapPt, cutMarginPt, inputFolder, stamp));
    } catch (eProduce) {
      ctxError = (eProduce && eProduce.message) ? eProduce.message : String(eProduce);
      // 배치 자체가 실패한 시트는 아무것도 안 그려졌으니 닫는다. 그리기 도중 실패는
      // _produceRangeSheet 가 failedItems 로 보고하고 문서를 남긴다.
      try { if (sctx.doc && !sctx.drawn) sctx.doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eCl) {}
      break;
    }
  }

  // ── 완료 메시지 ───────────────────────────────────────────────
  var msg = "완료: Range 시트 " + sheetOutputs.length + "/" + sheetPlan.length + "장 생성\n\n" +
    "스크립트: " + SCRIPT_VARIANT + "\n" +
    "고객 이름: " + options.nameText + "\n" +
    "스티커 이름: " + (options.stickerName ? options.stickerName : "(없음 — 이름·데코 안 넣음)") + "\n" +
    "범위: " + RANGE_LABELS[options.range] + " = 면적 등급 " + _rangeAreaLabel(options.range) + " / 셀 = 칼선 포함 박스 / 최소 간격 " + GAP_DEFAULT_MM + "mm" +
    " / 사진별 최소 " + RANGE_MIN_PER_PHOTO + "개 · 개수 차이 ≤ " + RANGE_SPREAD_MAX +
    " / 칼선 여백 " + (options.cutMarginMm || 0) + "mm\n" +
    "입력: 페어 " + pairs.length + "개 중 " + layoutPairs.length + "개 사용 → " + sheetPlan.length + "시트\n";

  var allFailed = [];
  for (var so = 0; so < sheetOutputs.length; so++) {
    var s2 = sheetOutputs[so];
    var pr = s2.packResult;
    msg += "\n시트 " + (so + 1) + ": 생성 스티커 " + s2.drawnPlacements.length + "장 (계획 " + pr.placed.length + "장) · 디자인 " + s2.drawnDesigns + "개" +
      " · 배치 계획 box fill " + (pr.fill * 100).toFixed(1) + "%\n" +
      "    보장(계획): 사진별 최소 " + pr.minCount + "개 · 개수 차이 " + pr.spread + " (상한 " + (pr.rules ? pr.rules.spreadMax : RANGE_SPREAD_MAX) + ")" +
      (pr.coverageMissing ? "  ⚠ 두 등급을 다 못 넣은 사진×등급 " + pr.coverageMissing + "건" : " · 사진마다 두 등급") + "\n" +
      "    생성 크기: " + _rangeSizeSummary(s2.drawnPlacements) + "\n" +
      "    생성 사진별: " + _rangePhotoSummary(s2.drawnPlacements) + "\n" +
      "    탐색: " + pr.runs + "조합 / " + s2.packMs + "ms\n" +
      "    배치: 면적 등급 행 조판 " + _rangeAreaLabel(options.range) + " · 행 " + pr.rows.length + "개 (" + _rangeRowSummary(pr.rows) + ") · 양끝 맞춤" +
      (s2.band ? " · 이름 " + (Math.round(s2.band.heroH / MM_TO_PT * 10) / 10) + "mm 위 가운데" + (pr.flanks ? " · 이름 옆 세로 셀 " + pr.flanks + "장" : "") : "") +
      (pr.relaxed ? "  ⚠ 완화 규칙 (성긴 행 · 사진별 최소 " + RANGE_MIN_PER_PHOTO_RELAX + "장 · 차이 ≤ " + RANGE_SPREAD_MAX_RELAX + ") — 정상 규칙으로는 안 들어감, 셀이 시트에 비해 큼" : "") + "\n" +
      "    칼선 캐시 " + s2.cutCacheHits + "/" + s2.uniqueCount + " 히트 · 심볼 " + s2.symbolOk + "/" + s2.uniqueCount +
      (s2.cutFixCount > 0 ? " · 칼선 셀 초과 보정 " + s2.cutFixCount + "장" : "") + "\n";
    if (s2.nameSpec) {
      var nlines = [];
      for (var nl = 0; nl < s2.nameSpec.lines.length; nl++) nlines.push(s2.nameSpec.lines[nl].join(""));
      msg += "    이름 스티커: 아트 알파벳 — " + nlines.join(" / ") +
        " · 유닛 " + (Math.round(s2.nameSpec.unitMm * 10) / 10) + "mm · " +
        (Math.round(s2.nameSpec.cellW / MM_TO_PT * 10) / 10) + " × " + (Math.round(s2.nameSpec.cellH / MM_TO_PT * 10) / 10) + "mm" +
        (s2.nameInfo ? "" : "  ⚠ 그리기 실패 (제작 오류 참조)") + "\n";
    } else if (s2.nameSkipped) {
      msg += "    ⚠ 이름 스티커 없음: " + s2.nameSkipped + "\n";
    }
    if (s2.decoInfo) {
      msg += "    데코 스티커: " + s2.decoDrawn + "/" + s2.decoInfo.want + "개 (디자인 " + s2.decoInfo.designs + " + " + DECO_EXTRA + ") · 행 남는 폭에 · " +
        (Math.round(s2.decoInfo.sizeMm * 10) / 10) + "mm" +
        (s2.decoInfo.shortfall > 0 ? "  ⚠ " + s2.decoInfo.shortfall + "개 부족 (행에 자리 없음)" : "") + "\n";
    }
    if (s2.savedPath) msg += "    저장: " + s2.savedPath + "\n";
    else msg += "    ⚠ 저장 안 됨: " + s2.saveError + "\n";
    for (var fi = 0; fi < s2.failedItems.length; fi++) allFailed.push(s2.failedItems[fi]);
    if (s2.skippedPlacements > 0) msg += "    ⚠ trace 실패로 skip 된 placement: " + s2.skippedPlacements + "개\n";
  }
  if (ctxError) {
    msg += "\n⚠ 시트 " + (sheetOutputs.length + 1) + " 생성 중단 (이후 시트 미생성): " + ctxError + "\n";
  }
  if (allFailed.length > 0) {
    var seenFail = {};
    msg += "\n제작 오류 (해당 시트는 자동 저장하지 않음 — 원인을 확인한 뒤 다시 생성):";
    for (var fk = 0; fk < allFailed.length; fk++) {
      var failKey = "$" + allFailed[fk].base + ":" + allFailed[fk].error;
      if (seenFail[failKey]) continue;
      seenFail[failKey] = true;
      msg += "\n- " + allFailed[fk].base + ": " + allFailed[fk].error;
    }
  }

  if (testConfig) {
    testConfig.lastMessage = msg;
  } else {
    alert(msg);
  }
  if (testConfig && testConfig.closeAfter) {
    for (var tc = 0; tc < sheetOutputs.length; tc++) {
      try { sheetOutputs[tc].doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eTestClose) {}
    }
  }

  // ═════════════════════════════════════════════════════════
  //  RANGE 배치 엔진 — 순수 ES3, Adobe API 호출 없음
  //  좌표계: 원점 = body 좌상단, y 는 아래로 증가 (mixed.jsx 셀 좌표와 동일).
  //  간격 처리: bin 을 (W+gap)×(H+gap), 아이템을 (w+gap)×(h+gap) 로 확장해 계산한다.
  //  그러면 이웃끼리는 정확히 gap 만큼 떨어지고 외곽에는 여백을 요구하지 않는다.
  // ═════════════════════════════════════════════════════════

  function _isAllowedDesignCount(n) {
    for (var i = 0; i < RANGE_DESIGN_COUNTS.length; i++) if (RANGE_DESIGN_COUNTS[i] === n) return true;
    return false;
  }

  // 1·4 → 1시트, 8 → 2시트 (listbox 순서대로 앞 4장 / 뒤 4장).
  // ══ 엔진 — Everstory_mixed.jsx 2026-09-12 판에서 복사 (이름 아트 알파벳 · 데코) ═══════
  // 2026-09-17: 이름 스타일(COMPOSED_NAME_STYLES)을 받는다 — retro 는 복사 당시 계산 그대로, bubble 은 통짜 분기.

  // 이름 스타일 표 — 키가 비었으면 첫 번째(retro). 모르는 키면 null (호출부가 막는다).
  function _nameStyle(key) {
    if (key === undefined || key === null || key === "") return COMPOSED_NAME_STYLES[0];
    for (var i = 0; i < COMPOSED_NAME_STYLES.length; i++) {
      if (COMPOSED_NAME_STYLES[i].key === String(key)) return COMPOSED_NAME_STYLES[i];
    }
    return null;
  }

  // arrange (선택) = 스타일 표와 다른 배열로 쓸 때 (작은 이름) — { joined, gapRatio, lineGapRatio, coreOnly }.
  //   joined = 이름 전체 칼선 하나(붙인 글자) / 글자마다 칼선 · gapRatio · lineGapRatio = 글자·줄 사이 (유닛 비율) ·
  //   coreOnly = 버블 옆 장식(SIDE L/R) 없이. 없으면 스타일 표 그대로 (두 스타일 모두 떨어진 글자 · bubble 은 옆 장식 없음).
  function _letterBlockSpec(nameText, unitMm, tag, styleKey, arrange) {
    if (!nameText) return null;
    var style = _nameStyle(styleKey);
    if (!style) throw new Error("알 수 없는 이름 스타일: " + styleKey);
    // **NFC 합성 필수.** macOS 는 한글을 NFD(자모 분해)로 주는 경우가 많고, 그러면
    // "하린" 이 ᄒ/ᅡ/ᄅ/ᅵ/ᆫ 5 코드포인트로 쪼개진다. Bagel Fat One 은 한글 **음절**
    // (U+AC00~)은 가졌지만 **자모**(U+1100~)는 없어서 한 글자도 안 그려진다
    // (2026-08-22 실측 사고). 헤더는 이미 _nfcHangul 을 쓰고 있었는데 여기만 빠져 있었다.
    var composed = _nfcHangul(String(nameText));
    // **스페이스 = 줄바꿈. 그 외에는 무조건 한 줄** (사용자 지정 2026-08-23).
    // 예전에는 스페이스를 버리고 열 상한(6)으로 접었는데, "Charles Cho" 가
    // `c h a r / l e s c / h o` 로 잘려 단어가 뭉갰다. 이름은 단어가 안 끊겨야 읽힌다.
    var words = composed.split(/\s+/);
    var lines = [];
    var all = [];
    for (var w = 0; w < words.length; w++) {
      var lineChars = [];
      for (var i = 0; i < words[w].length; i++) {
        var ch = words[w].charAt(i);
        if (/\s/.test(ch)) continue;
        lineChars.push(ch);
        all.push(ch);
      }
      if (lineChars.length > 0) lines.push(lineChars);
    }
    if (lines.length === 0) return null;
    // 아트 알파벳은 **대문자 A–Z 뿐**이다. 전부 라틴 문자면 대문자로 올려 아트로 가고,
    // 한 글자라도 아니면 (한글·숫자·하이픈·아포스트로피) **블록 전체**가 폰트+프레임
    // 모드로 간다. 한 이름 안에서 섞으면 스타일이 갈려 깨져 보인다.
    // 폴백 사실은 _drawLetterBlock 이 완료 메시지로 보고한다 — 조용히 바뀌지 않는다.
    var isArt = true;
    for (var ai = 0; ai < all.length; ai++) {
      if (!LETTER_ART_RE.test(all[ai])) { isArt = false; break; }
    }
    if (isArt) {
      for (var lu = 0; lu < lines.length; lu++) {
        for (var cu = 0; cu < lines[lu].length; cu++) {
          lines[lu][cu] = lines[lu][cu].toUpperCase();
        }
      }
      for (var au = 0; au < all.length; au++) all[au] = all[au].toUpperCase();
    }
    var maxLen = 0;
    for (var li = 0; li < lines.length; li++) {
      if (lines[li].length > maxLen) maxLen = lines[li].length;
    }
    var spec = {
      base: "__NAME_" + tag + "__",
      isLetterBlock: true,
      lines: lines,      // 단어별 글자 배열 — 그리기·치수 계산의 기준
      chars: all,        // 전체 글자 (조각 수·글리프 보고용)
      maxLen: maxLen,    // 가장 긴 줄의 글자 수 = 폰트 모드의 블록 폭을 정한다
      isArt: isArt,      // true = 스타일의 아트 알파벳 라이브러리에서 꺼내 그린다
      nameStyle: style.key,
      whole: !!(style.whole && isArt),   // true = 스타일 치수표(bubble V2 틀 · 글자 SIL · 옆 장식 틀)
      aspect: 1
    };
    if (arrange) {
      spec.joined = !!arrange.joined;
      spec.gapRatio = arrange.gapRatio;
      spec.lineGapRatio = arrange.lineGapRatio;
      spec.coreOnly = !!arrange.coreOnly;
    } else if (spec.whole) {
      spec.joined = !!style.joined;         // 스타일 표 배열 (bubble 첫 이름 = 떨어진 글자 · 옆 장식 없음)
      spec.coreOnly = !!style.coreOnly;
    }
    return _letterBlockResize(spec, unitMm);
  }

  // 붙인 글자(이름 전체 칼선 하나)인가 — 작은 이름(arrange.joined)만 그렇다. 첫 이름은 두 스타일 모두 떨어진 글자
  // (2026-09-23 사용자 "떨어진 글씨가 메인" — retro 스펙엔 joined 가 없고, bubble 은 스타일 표 joined false).
  function _nameJoined(spec) {
    return spec.joined === true;
  }

  // 글자 틀 치수. retro 는 표 그대로({aw, cap, bl, …}), bubble 은 자리에 맞는 틀({aw, bl, fh}) — 줄 맨 앞은 L, 맨 끝은 R.
  function _artLetterMetric(style, ch, first, last) {
    var t = style.metrics[ch];
    if (!t) return null;
    if (!style.whole) return t;
    return t[_artLetterVariant(t, first, last)];
  }

  // 한 글자 줄은 가진 쪽 장식을 쓴다 (L 과 R 을 둘 다 가진 글자는 지금 없다 — 생기면 L 만 쓴다).
  function _artLetterVariant(t, first, last) {
    if (first && t.L) return "L";
    if (last && t.R) return "R";
    return "core";
  }

  // bubble 폭 계수 — retro(_letterArtWCoef 아래 본문)와 같은 뜻: 블록 폭 = unit × 계수, cap = unit / artHCoef.
  // 틀 높이가 capPt × fh 라 줄 위·아래로 나가는 양도 fh 를 곱해 잰다.
  function _letterArtWCoefWhole(spec, style) {
    var i, j, m, line, sum, coef, above = 0, below = 0, best = 0;
    var sides = !spec.coreOnly, gapRatio = (typeof spec.gapRatio === "number") ? spec.gapRatio : style.gap;
    for (i = 0; i < spec.lines.length; i++) {
      line = spec.lines[i];
      for (j = 0; j < line.length; j++) {
        m = _artLetterMetric(style, line[j], sides && j === 0, sides && j === line.length - 1);
        if (!m) return null;
        if (m.bl * m.fh > above) above = m.bl * m.fh;
        if ((1 - m.bl) * m.fh > below) below = (1 - m.bl) * m.fh;
      }
    }
    var hCoef = above + below;
    if (hCoef <= 0) return null;
    for (i = 0; i < spec.lines.length; i++) {
      line = spec.lines[i];
      sum = 0;
      for (j = 0; j < line.length; j++) {
        m = _artLetterMetric(style, line[j], sides && j === 0, sides && j === line.length - 1);
        sum += m.aw * m.fh;
      }
      coef = sum / hCoef + (line.length - 1) * gapRatio;
      if (coef > best) best = coef;
    }
    spec.artHCoef = hCoef;
    spec.artAboveCoef = above;
    spec.artWCoef = best;
    return best;
  }

  function _letterArtWCoef(spec) {
    if (typeof spec.artWCoef === "number") return spec.artWCoef;
    if (spec.whole) return _letterArtWCoefWhole(spec, _nameStyle(spec.nameStyle));
    var i, j, m;
    var above = 0, below = 0;
    for (i = 0; i < spec.chars.length; i++) {
      m = LETTER_ART_METRICS[spec.chars[i]];
      if (!m) return null;      // 아트에 없는 글자 — 호출부가 폰트 모드로 돌아간다
      var a = m.bl / m.cap;
      var b = (1 - m.bl) / m.cap;
      if (a > above) above = a;
      if (b > below) below = b;
    }
    var hCoef = above + below;
    if (hCoef <= 0) return null;
    var best = 0;
    for (i = 0; i < spec.lines.length; i++) {
      var sum = 0;
      for (j = 0; j < spec.lines[i].length; j++) {
        m = LETTER_ART_METRICS[spec.lines[i][j]];
        sum += m.aw / m.cap;
      }
      var coef = sum / hCoef + (spec.lines[i].length - 1) * ((typeof spec.gapRatio === "number") ? spec.gapRatio : LETTER_GAP_RATIO);
      if (coef > best) best = coef;
    }
    spec.artHCoef = hCoef;
    spec.artAboveCoef = above;   // baseline 깊이 = capPt × 이 값 (행 위에서부터)
    spec.artWCoef = best;
    return best;
  }

  function _letterBlockResize(spec, unitMm) {
    var unit = unitMm * MM_TO_PT;
    var style = spec.whole ? _nameStyle(spec.nameStyle) : null;
    // 글자·줄 사이 비율 — 배열을 바꾼 스펙(두 번째 이름)은 스펙 값, 아니면 스타일 값 (retro 는 줄 사이 = 글자 사이).
    var gapRatio = (typeof spec.gapRatio === "number") ? spec.gapRatio : (style ? style.gap : LETTER_GAP_RATIO);
    var lineRatio = (typeof spec.lineGapRatio === "number") ? spec.lineGapRatio : (style ? style.lineGap : gapRatio);
    var gap = unit * gapRatio;
    spec.unitMm = unitMm;
    spec.unit = unit;
    spec.innerGap = gap;
    spec.lineGap = unit * lineRatio;   // 줄 사이
    spec.halo = style ? unit * style.halo : 0;          // 통짜 흰 테두리 두께 (블록 치수에 들어 있다)
    var artCoef = null;
    if (spec.isArt) artCoef = _letterArtWCoef(spec);
    if (artCoef !== null) {
      // 아트는 글자마다 폭이 다르다 (I 0.59 ~ M 0.94 fh). 정사각 유닛으로 잡으면
      // I 에도 M 폭을 줘서 블록이 20퍼센트쯤 헛되이 넓어진다 (HARIN 60.8 → 46.4mm).
      spec.capPt = unit / spec.artHCoef;          // 목표 cap height
      spec.baselinePt = spec.capPt * spec.artAboveCoef;  // 행 위 → baseline 깊이
      spec.cellW = style ? unit * artCoef + 2 * spec.halo : unit * artCoef;
    } else {
      spec.cellW = spec.maxLen * unit + (spec.maxLen - 1) * gap;
    }
    // 높이는 두 모드가 같다 — 아트도 가장 불리한 글자의 프레임이 딱 unit 이다.
    if (style) spec.cellH = spec.lines.length * unit + (spec.lines.length - 1) * spec.lineGap + 2 * spec.halo;
    else spec.cellH = spec.lines.length * unit + (spec.lines.length - 1) * spec.lineGap;
    return spec;
  }

  function _letterUnitToFit(block, wPt) {
    var denom = null;
    if (block.isArt) denom = _letterArtWCoef(block);
    if (denom !== null && block.whole) denom += 2 * _nameStyle(block.nameStyle).halo;   // 흰 테두리도 unit 에 비례
    if (denom === null) {
      var n = block.maxLen;
      denom = n + (n - 1) * LETTER_GAP_RATIO;
    }
    if (denom <= 0) return LETTER_UNIT_MM;
    return (wPt / denom) / MM_TO_PT;
  }

  function _artLibFile(name) {
    var scriptDir = (new File($.fileName)).parent;
    var cands = [
      scriptDir.fsName + "/templates/" + name,
      scriptDir.parent.fsName + "/templates/" + name
    ];
    for (var i = 0; i < cands.length; i++) {
      var c = new File(cands[i]);
      if (c.exists) return c;
    }
    return null;
  }

  // 반환 { doc, mine } — mine = 이번 실행에서 새로 열었다 (닫아도 된다).
  // 운영자가 같은 라이브러리 .ai 를 이미 열어 고치는 중이면 app.open 은 새로 열지 않고 **그 문서**를 돌려준다
  // (2026-12-05 Illustrator 2026 재현) — 예전엔 그걸 _closeArtLibs 가 저장 없이 닫아 고친 내용이 날아갔다.
  // 라이브러리에서는 복제만 하므로 이미 열려 있던 문서는 그대로 쓰고 닫지 않는다. 새로 연 문서는
  // 돌려받은 핸들 대신 경로로 다시 찾는다 (app.open 이 엉뚱한 핸들을 준 적이 있다, 2026-11-05).
  function _openArtLibDoc(f) {
    var prev = null;
    try { prev = app.activeDocument; } catch (eNo) {}
    var doc = _openDocByPath(f), mine = false;
    if (!doc) {
      app.open(f);
      doc = _openDocByPath(f);
      if (!doc) throw new Error(File.decode(f.name) + " 를 열었는데 문서를 못 찾았습니다");
      mine = true;
    }
    if (prev) { try { app.activeDocument = prev; } catch (eAct) {} }
    return { doc: doc, mine: mine };
  }

  // 열린 문서 중 파일 경로가 f 인 것 (한글 경로는 NFD/NFC 가 섞여 들어오므로 둘 다 NFC 로 맞춰 비교)
  function _openDocByPath(f) {
    var want = _nfcHangul(String(f.fsName)), nm = File.decode(f.name);
    for (var i = app.documents.length - 1; i >= 0; i--) {
      try {
        var d = app.documents[i];
        if (d.name === nm && _nfcHangul(String(d.fullName.fsName)) === want) return d;
      } catch (eDoc) {}
    }
    return null;
  }

  // 아트 라이브러리 문서 (이번 실행에서 한 번만 연다). what = 오류 문구용 이름.
  function _artLibDoc(fileName, what) {
    var d = ART_LIB_DOCS["$" + fileName];
    if (d) {
      // 운영자가 손으로 닫았을 수 있다 — 건드려 보고 죽었으면 다시 연다.
      try { var probe = d.name; return d; }
      catch (eDead) { d = null; }
    }
    var f = _artLibFile(fileName);
    if (!f) {
      throw new Error(what + " 라이브러리가 없습니다 — templates/" + fileName +
        " (그룹 이름은 'LTR A' · 'DECO HEART' 처럼, 밑줄 아님)");
    }
    var opened = _openArtLibDoc(f);
    d = opened.doc;
    ART_LIB_DOCS["$" + fileName] = d;
    ART_LIB_KEEP["$" + fileName] = !opened.mine;
    return d;
  }

  // 열어 둔 라이브러리를 모두 닫는다 — 시트마다 finally 에서 부른다 (예외가 나도 열린 채 남기지 않는다).
  function _closeArtLibs() {
    for (var k in ART_LIB_DOCS) {
      if (!ART_LIB_DOCS.hasOwnProperty(k) || !ART_LIB_DOCS[k]) continue;
      if (!ART_LIB_KEEP[k]) {
        try { ART_LIB_DOCS[k].close(SaveOptions.DONOTSAVECHANGES); } catch (eC) {}
      }
      ART_LIB_DOCS[k] = null;
      ART_LIB_KEEP[k] = false;
    }
  }

  // payload = { deco, style (없으면 retro), pad (pt — bubble 은 칼선 여백만큼 박스 안쪽에 그린다) }
  // 반환 { art, cut, pieces } — pieces = 칼선 조각 수 (style.decoBorder 면 떨어진 장식마다 조각이 따로).
  function _drawDecoSticker(sheetDoc, payload, x, y, w, h, printL, kissL, cutSpot) {
    var style = _nameStyle(payload.style);
    if (!style) throw new Error("알 수 없는 이름 스타일: " + payload.style);
    var lib = _artLibDoc(style.decoLib, "데코");
    app.activeDocument = sheetDoc;
    sheetDoc.activeLayer = printL;
    var src;
    try { src = lib.groupItems.getByName("DECO " + payload.deco); }
    catch (eN) {
      throw new Error("데코 '" + payload.deco + "' 가 라이브러리에 없습니다 (" + style.decoLib + " · DECO " +
        payload.deco + ")");
    }
    var pad = (payload.pad > 0) ? payload.pad : 0;
    var dup = src.duplicate(printL, ElementPlacement.PLACEATEND);
    var gb = dup.geometricBounds;
    var sw = gb[2] - gb[0], sh = gb[1] - gb[3];
    if (sw > 0 && sh > 0) {
      var s = (w - 2 * pad) / sw;
      if ((h - 2 * pad) / sh < s) s = (h - 2 * pad) / sh;
      dup.resize(s * 100, s * 100);
    }
    gb = dup.geometricBounds;     // resize 후 반드시 다시 읽는다
    var cw = gb[2] - gb[0], chh = gb[1] - gb[3];
    dup.translate(x + (w - cw) / 2 - gb[0], y - (h - chh) / 2 - gb[1]);
    try { dup.name = "Deco_" + payload.deco; } catch (eNm) {}
    var cut, pieces = 1;
    if (style.decoBorder) {
      // 여백 0: 크기·자리는 위에서 흰 테두리(SIL)까지 넣은 틀로 정했다(그림 크기 그대로). 이제 SIL 을 인쇄에서 빼고
      // 남은 그림 조각을 합친 바깥 윤곽을 칼선으로 — 떨어진 장식(해 빛살 등)은 조각이 따로 남는다 (이름과 같다).
      var sils = [], k;
      _artSilhouettes(dup, sils);
      if (!sils.length) {
        throw new Error("데코 '" + payload.deco + "' 에 흰 테두리(SIL)가 없습니다 — 라이브러리 구조가 바뀌었는지 확인 (" + style.decoLib + ")");
      }
      for (k = 0; k < sils.length; k++) sils[k].remove();
      var u = _artOuterUnion(sheetDoc, [dup], 0, printL);
      u.shape.move(kissL, ElementPlacement.PLACEATEND);
      cut = u.shape;
      pieces = u.pieces;
    } else {
      var outline = _artOutlinePath(dup);
      if (!outline) {
        throw new Error("데코 '" + payload.deco + "' 의 칼선을 못 만들었습니다 — " +
          "라이브러리에 바깥 실루엣 도형 1개가 있어야 합니다");
      }
      cut = _artCutOuterOnly(outline.duplicate(kissL, ElementPlacement.PLACEATEND));
    }
    try { cut.name = "Cutline_" + payload.deco; } catch (eCn) {}
    _forceCutContourStroke(cut, cutSpot);
    return { art: dup, cut: cut, pieces: pieces };
  }

  function _artShapeCandidates(item, out) {
    if (!item) return;
    try {
      if (item.typename === "PathItem" || item.typename === "CompoundPathItem") {
        out.push(item);
        return;
      }
      if (item.typename === "GroupItem") {
        for (var i = 0; i < item.pageItems.length; i++) _artShapeCandidates(item.pageItems[i], out);
      }
    } catch (e) {}
  }

  function _artOutlinePath(group) {
    var shapes = [];
    _artShapeCandidates(group, shapes);
    var best = null, bestA = -1;
    for (var i = 0; i < shapes.length; i++) {
      var b;
      try { b = shapes[i].geometricBounds; } catch (eB) { continue; }
      var a = (b[2] - b[0]) * (b[1] - b[3]);
      if (a > bestA) { bestA = a; best = shapes[i]; }
    }
    return best;
  }

  // 칼선 복제본에서 구멍 윤곽을 지운다 — 가장 큰 하위 패스와 감긴 방향이 반대인 것 (_drawNameHalo 와 같은 규칙).
  // 레트로 데코 HEART · CUPCAKE · BONE · CAMERA · RAINBOW · FLOWER 는 가장 큰 도형이 검정 테두리 고리(바깥선 + 라이브러리 약 6pt,
  // 시트 약 0.2mm 안쪽 선)라 그대로 쓰면 칼선이 두 줄이 된다 (2026-09-17 실제 시트에서 확인). 같은 방향의 섬은 남긴다.
  function _artCutOuterOnly(cut) {
    if (cut.typename !== "CompoundPathItem" || cut.pathItems.length < 2) return cut;
    var big = null, sign, i;
    for (i = 0; i < cut.pathItems.length; i++) {
      if (!big || Math.abs(cut.pathItems[i].area) > Math.abs(big.area)) big = cut.pathItems[i];
    }
    sign = big.area >= 0 ? 1 : -1;
    for (i = cut.pathItems.length - 1; i >= 0; i--) {
      if ((cut.pathItems[i].area >= 0 ? 1 : -1) !== sign) cut.pathItems[i].remove();
    }
    return cut;
  }

  // 이름 블록 안 글자 자리 — 그리기와 주문 보드 미리보기 공용 (순수 계산).
  // pt, 블록 좌상단 원점, y 아래로. [{ ch, variant, paint, group, line, x, y, w, h, missing }] — w×h 가 글자 틀 (라이브러리 그룹 geometricBounds).
  // variant: bubble 은 "core" | "L" | "R" (옆 장식), retro 는 "". paint = 바꿔 칠한 색 (라이브러리 원래 색이면 "", retro 는 늘 ""),
  // group = 꺼낼 라이브러리 그룹 ('LTR A' · 'LTR A PINK'). 표에 없는 글자는 missing (자리를 차지하지 않는다).
  // 줄마다 폭을 먼저 재서 가운데 정렬하고, 모든 글자가 그 줄의 baseline(블록 위에서 baselinePt 아래)에 선다.
  function _artLetterBoxes(block) {
    var style = block.whole ? _nameStyle(block.nameStyle) : null;
    var halo = block.halo ? block.halo : 0, out = [], ln, ci, line, lineW, m, fh, cur, baseY, first, last;
    var paintPtr = 0, prevPaint, pick, paint, sides = !block.coreOnly;
    // 줄 사이 = lineGap (retro 기본 스펙은 lineGap = innerGap 이라 예전과 같다 · 손으로 만든 블록은 innerGap).
    var lineStep = block.unit + ((typeof block.lineGap === "number") ? block.lineGap : block.innerGap);
    for (ln = 0; ln < block.lines.length; ln++) {
      line = block.lines[ln];
      prevPaint = null;
      lineW = (line.length - 1) * block.innerGap;
      for (ci = 0; ci < line.length; ci++) {
        if (style) {
          m = _artLetterMetric(style, line[ci], sides && ci === 0, sides && ci === line.length - 1);
          if (m) lineW += m.aw * block.capPt * m.fh;
        } else {
          m = LETTER_ART_METRICS[line[ci]];
          if (m) lineW += m.aw * block.capPt / m.cap;
        }
      }
      cur = style ? halo + (block.cellW - 2 * halo - lineW) / 2 : (block.cellW - lineW) / 2;
      baseY = style ? halo + ln * lineStep + block.baselinePt : ln * lineStep + block.baselinePt;
      for (ci = 0; ci < line.length; ci++) {
        first = sides && ci === 0;          // 옆 장식은 줄 맨 앞·끝 글자만 (coreOnly 면 없음)
        last = sides && ci === line.length - 1;
        m = style ? _artLetterMetric(style, line[ci], first, last) : LETTER_ART_METRICS[line[ci]];
        if (!m) {
          // 라이브러리에 글자가 없다 — 그리기가 missingGlyphs 로 보고한다 (조용히 건너뛰면 이름에 구멍이 난다).
          out.push({ ch: line[ci], variant: "", paint: "", group: "", line: ln, x: cur, y: baseY, w: 0, h: 0, missing: true });
          continue;
        }
        fh = style ? block.capPt * m.fh : block.capPt / m.cap;
        paint = "";
        if (style && style.paints) {
          pick = _artLetterPaint(style, line[ci], prevPaint, paintPtr);
          if (pick) {
            paintPtr = pick.next;
            prevPaint = pick.paint;
            if (pick.paint !== style.paints[line[ci]][0]) paint = pick.paint;
          }
        }
        out.push({ ch: line[ci], variant: style ? _artLetterVariant(style.metrics[line[ci]], first, last) : "",
                   paint: paint, group: "LTR " + line[ci] + (paint ? " " + paint : ""),
                   line: ln, x: cur, y: baseY - m.bl * fh, w: m.aw * fh, h: fh, missing: false });
        cur += m.aw * fh + block.innerGap;
      }
    }
    return out;
  }

  // 글자 색 — 돌림 순서(style.paintCycle)의 ptr 자리부터 보며, 그 글자가 가진 색(style.paints) 중 앞 글자 색(prev)과 다른 첫 색.
  // 반환 { paint, next } (next = 다음 글자가 볼 자리). 표에 없는 글자면 null (라이브러리 원래 색으로 그린다).
  function _artLetterPaint(style, ch, prev, ptr) {
    var can = style.paints[ch], cyc = style.paintCycle, k, j, c;
    if (!can || !can.length || !cyc || !cyc.length) return null;
    for (k = 0; k < cyc.length; k++) {
      c = cyc[(ptr + k) % cyc.length];
      if (c === prev) continue;
      for (j = 0; j < can.length; j++) {
        if (can[j] === c) return { paint: c, next: (ptr + k + 1) % cyc.length };
      }
    }
    return { paint: can[0], next: ptr };
  }

  // 라이브러리 글자 복제본에서 이 자리에 안 쓰는 옆 장식(SIDE L / SIDE R)을 뺀다 — 남은 그룹 경계 = 치수표의 틀.
  function _artKeepSides(group, variant) {
    for (var i = group.groupItems.length - 1; i >= 0; i--) {
      var g = group.groupItems[i];
      if ((g.name === "SIDE L" && variant !== "L") || (g.name === "SIDE R" && variant !== "R")) g.remove();
    }
  }

  // 이름이 "SIL" 인 도형 (글자 + 안쪽 장식의 바깥 윤곽 · 옆 장식 묶음 안에도 하나) 을 모은다.
  function _artSilhouettes(item, out) {
    if (!item) return;
    try {
      if (item.name === "SIL" && (item.typename === "PathItem" || item.typename === "CompoundPathItem")) {
        out.push(item);
        return;
      }
      if (item.typename === "GroupItem") {
        for (var i = 0; i < item.pageItems.length; i++) _artSilhouettes(item.pageItems[i], out);
      }
    } catch (e) {}
  }

  // 도형을 dest 그룹에 단색으로 복사 (컴파운드는 하위 패스를 풀어서) — Pathfinder 는 칠 없는 패스에서 빈 결과를 낸다.
  function _artCopySolid(item, dest) {
    var black = new RGBColor(), i, d;
    black.red = 0; black.green = 0; black.blue = 0;
    if (item.typename === "PathItem") {
      d = item.duplicate(dest, ElementPlacement.PLACEATEND);
      d.stroked = false; d.filled = true; d.fillColor = black;
    } else if (item.typename === "CompoundPathItem") {
      for (i = 0; i < item.pathItems.length; i++) {
        d = item.pathItems[i].duplicate(dest, ElementPlacement.PLACEATEND);
        d.stroked = false; d.filled = true; d.fillColor = black;
      }
    } else if (item.typename === "GroupItem") {
      for (i = 0; i < item.pageItems.length; i++) _artCopySolid(item.pageItems[i], dest);
    }
  }

  function _artGatherPaths(item, out) {
    if (!item) return;
    if (item.typename === "PathItem") out.push(item);
    else if (item.typename === "CompoundPathItem") { for (var j = 0; j < item.pathItems.length; j++) out.push(item.pathItems[j]); }
    else if (item.typename === "GroupItem") { for (var i = 0; i < item.pageItems.length; i++) _artGatherPaths(item.pageItems[i], out); }
  }

  // 도형들(sources)을 합친 바깥 윤곽 — 이름·데코 칼선 공용. haloPt > 0 이면 그만큼 부풀려 합친다.
  // 단색 복사 → (Offset Path 라이브 이펙트, jntp 0 = 라운드 → 확장 → 단색 복사) → Pathfinder 더하기 → 구멍 버림
  // (Everstory_calligraphy.jsx _offsetShape 와 같은 방식 — 굵은 획 + expandStyle 은 여백이 사라진다).
  // 결과는 printL 에 새 도형 하나(조각이 여럿이면 컴파운드) — 호출부가 칠하거나 KissCut 으로 옮긴다. 반환 { shape, pieces }.
  function _artOuterUnion(sheetDoc, sources, haloPt, printL) {
    var i, sel, expanded, united, paths, big, sign, outer, shape;
    var src = printL.groupItems.add();
    for (i = 0; i < sources.length; i++) _artCopySolid(sources[i], src);
    if (haloPt > 0) {
      src.applyEffect('<LiveEffect name="Adobe Offset Path"><Dict data="R mlim 4 R ofst ' + haloPt + ' I jntp 0 "/></LiveEffect>');
      sheetDoc.selection = null;
      src.selected = true;
      app.executeMenuCommand("expandStyle");
      sel = sheetDoc.selection;
      if (!sel || sel.length === 0) throw new Error("윤곽 부풀리기 실패 (Offset Path)");
      expanded = sel[0];
      sheetDoc.selection = null;
    } else {
      expanded = src;
    }
    var solid = printL.groupItems.add();
    _artCopySolid(expanded, solid);
    try { expanded.remove(); } catch (eEx) {}
    sheetDoc.selection = null;
    solid.selected = true;
    app.executeMenuCommand("group");
    app.executeMenuCommand("Live Pathfinder Add");
    app.executeMenuCommand("expandStyle");
    sel = sheetDoc.selection;
    if (!sel || sel.length === 0) throw new Error("윤곽 합치기 실패 (Pathfinder)");
    united = sel[0];
    sheetDoc.selection = null;
    paths = [];
    _artGatherPaths(united, paths);
    big = null;
    for (i = 0; i < paths.length; i++) if (!big || Math.abs(paths[i].area) > Math.abs(big.area)) big = paths[i];
    if (!big) throw new Error("윤곽 합치기 결과가 비었습니다");
    // 구멍(감긴 방향이 가장 큰 윤곽과 반대)은 버린다 — 칼선은 바깥만 딴다.
    sign = big.area >= 0 ? 1 : -1;
    outer = [];
    for (i = 0; i < paths.length; i++) {
      if ((paths[i].area >= 0 ? 1 : -1) === sign) outer.push(paths[i].duplicate(printL, ElementPlacement.PLACEATEND));
    }
    try { united.remove(); } catch (eUn) {}
    if (outer.length === 1) {
      shape = outer[0];
    } else {
      for (i = 0; i < outer.length; i++) outer[i].selected = true;
      app.executeMenuCommand("compoundPath");
      shape = sheetDoc.selection[0];
      sheetDoc.selection = null;
    }
    return { shape: shape, pieces: outer.length };
  }

  // 붙인 글자 이름 칼선 = sources(bubble 글자는 SIL, retro 글자는 글자 그룹 통째)를 haloPt 만큼 부풀려 합친 바깥 윤곽
  // (_artOuterUnion). haloPt > 0 이면 같은 도형을 흰색으로 글자 밑에 깔아 인쇄와 칼선의 정합 오차가 없다.
  // haloPt 0 (지금) = 부풀리지 않고 합친 글자 윤곽이 곧 칼선 — 흰 도형은 글자에 가려 안 보이니 만들지 않는다 (shape = null).
  // 글자가 안 닿는 자리·옆 장식은 조각이 따로 남는다 (pieces). cutName 없으면 "Cutline_name". 반환 { shape, cut, pieces }.
  function _drawNameHalo(sheetDoc, sources, haloPt, printL, kissL, cutSpot, cutName) {
    var i, shape, white, cut, u;
    u = _artOuterUnion(sheetDoc, sources, haloPt, printL);
    shape = u.shape;
    if (haloPt > 0) {
      white = new RGBColor();
      white.red = 255; white.green = 255; white.blue = 255;
      if (shape.typename === "CompoundPathItem") {
        for (i = 0; i < shape.pathItems.length; i++) {
          shape.pathItems[i].stroked = false; shape.pathItems[i].filled = true; shape.pathItems[i].fillColor = white;
        }
      } else {
        shape.stroked = false; shape.filled = true; shape.fillColor = white;
      }
      shape.move(printL, ElementPlacement.PLACEATEND);   // 맨 아래 = 글자 밑
      try { shape.name = "NameHalo"; } catch (eNm) {}
      cut = shape.duplicate(kissL, ElementPlacement.PLACEATEND);
    } else {
      shape.move(kissL, ElementPlacement.PLACEATEND);
      cut = shape;
      shape = null;
    }
    try { cut.name = cutName || "Cutline_name"; } catch (eCn) {}
    _forceCutContourStroke(cut, cutSpot);
    return { shape: shape, cut: cut, pieces: u.pieces };
  }

  // 이름 블록 그리기. (x, y) = 블록 좌상단 (Illustrator 좌표, y 위로). 배열은 _nameJoined(block):
  //   떨어진 글자 (첫 이름 — 두 스타일 모두) = 글자마다 칼선 — bubble 글자는 'SIL'(글자 바깥 윤곽), retro 는 가장 큰 도형.
  //   붙인 글자 (작은 이름 — 두 스타일 모두) = 글자는 칼선 없이 그리고, 이름 전체를 합친 윤곽(_drawNameHalo)이 칼선.
  //   여백은 모두 0 (오프셋은 나중에 수동). block.drawTag = 두 번째 이름의 레이어 이름 표시 ("2" → Letter2_A_00 · Cutline_name2).
  function _drawArtLetterBlock(sheetDoc, block, x, y, printL, kissL, cutSpot) {
    var style = _nameStyle(block.nameStyle);
    if (!style) throw new Error("알 수 없는 이름 스타일: " + block.nameStyle);
    var lib = _artLibDoc(style.letterLib, "아트 알파벳");
    app.activeDocument = sheetDoc;
    sheetDoc.activeLayer = printL;
    sheetDoc.selection = null;
    var boxes = _artLetterBoxes(block), missing = [], noCut = [], dups = [], halo = null, i, b, src, dup, gb, s, srcs;
    var joined = _nameJoined(block), tag = block.drawTag ? String(block.drawTag) : "";
    for (i = 0; i < boxes.length; i++) {
      b = boxes[i];
      src = null;
      if (!b.missing) {
        try { src = lib.groupItems.getByName(b.group); } catch (eName) { src = null; }
      }
      if (!src) {
        // 라이브러리에 글자(또는 그 색 그룹)가 없다 — 조용히 건너뛰면 이름에 구멍이 난다.
        // 색 그룹이 없으면 라이브러리가 색 돌리기 전 것이다 → scripts/art_library 로 다시 만든다.
        missing.push(b.paint ? b.group : b.ch);
        continue;
      }
      dup = src.duplicate(printL, ElementPlacement.PLACEATEND);
      if (block.whole) _artKeepSides(dup, b.variant);
      gb = dup.geometricBounds;
      if (gb[1] - gb[3] > 0) {
        s = (b.h / (gb[1] - gb[3])) * 100;
        dup.resize(s, s);
      }
      // resize 후 bounds 는 **다시 읽어야 한다** — 앵커가 문서 기준이라 위치가 같이 변한다.
      gb = dup.geometricBounds;
      dup.translate((x + b.x) - gb[0], (y - b.y) - gb[1]);
      try { dup.name = "Letter" + tag + "_" + b.ch + "_" + _pad2(i); } catch (eL) {}
      dups.push(dup);
      if (joined) continue;
      // 칼선 — 인쇄 실루엣과 같은 기하를 KissCut 에 복제한다 (여백 0, 오프셋은 나중에 수동).
      // bubble 글자는 'SIL'(글자 바깥 윤곽 — 옆 장식은 위에서 뺐다)이 칼선, retro 글자는 가장 큰 도형.
      var letterSils = [];
      _artSilhouettes(dup, letterSils);
      var outline = (letterSils.length === 1) ? letterSils[0] : _artOutlinePath(dup);
      if (outline) {
        var cut = _artCutOuterOnly(outline.duplicate(kissL, ElementPlacement.PLACEATEND));
        try { cut.name = "Cutline" + tag + "_" + b.ch + "_" + _pad2(i); } catch (eC) {}
        _forceCutContourStroke(cut, cutSpot);
      } else {
        noCut.push(b.ch);
      }
    }
    // **칼선 없는 이름은 절대 조용히 넘기지 않는다.** 인쇄는 멀쩡한데 안 잘리는 시트가
    // 나가면 실물을 보기 전엔 모른다. 글자는 다 그려 놓고(눈으로 확인 가능) 여기서 터뜨린다.
    if (joined && dups.length > 0) {
      srcs = dups;                  // retro 글자 = 글자 그룹 통째를 합친다 (라이브러리에 SIL 이 없다)
      if (block.whole) {            // bubble 글자 = SIL(글자+장식 바깥 윤곽)끼리 — 없으면 라이브러리 구조가 바뀐 것
        srcs = [];
        for (i = 0; i < dups.length; i++) _artSilhouettes(dups[i], srcs);
        if (!srcs.length) throw new Error("버블 글자에 SIL(바깥 윤곽) 도형이 없습니다 — 라이브러리 구조가 바뀌었는지 확인");
      }
      halo = _drawNameHalo(sheetDoc, srcs, block.halo, printL, kissL, cutSpot, "Cutline_name" + tag);
    }
    sheetDoc.selection = null;
    try { $.gc(); } catch (eGc) {}
    if (noCut.length > 0) {
      throw new Error("아트 글자 " + noCut.join(",") + " 의 칼선을 못 만들었습니다 — " +
        "라이브러리 글자 구조가 바뀌었는지 확인 (바깥 실루엣 도형 1개가 있어야 함)");
    }
    return {
      count: block.chars.length,
      pieces: halo ? halo.pieces : block.chars.length,
      piecesAreLetters: !joined,
      missingGlyphs: missing,
      style: style.key,
      // 아트는 글자 속구멍이 아니라 그림 디테일(체커보드·줄무늬)이 최소 도형이라
      // _minCounterPt 를 태우면 0.35mm 위험선에 늘 걸린다 — 의미 없는 경고라 안 잰다.
      minCounterPt: null
    };
  }

  // ══ 이름 스펙 — Range 전용 (2026-09-12) ═══════════════════════════
  //   · 큰 레터 이름은 엔진(v3)이 위 가운데에 놓고 양옆 세로 셀·데코 자리까지 함께 짠다.
  //   · 아트는 대문자 A–Z 뿐 — 한글·숫자 이름은 이름 스티커를 건너뛰고 보고한다 (그 시트는 데코도 없다).
  function _rangeNameSpec(stickerName, binW, gapPt, styleKey) {
    if (!stickerName) return null;
    var spec = _letterBlockSpec(stickerName, LETTER_UNIT_MM, "ALPHA", styleKey);
    if (!spec) return null;
    if (!spec.isArt) {
      // 이 파일엔 폰트+프레임 엔진이 없다 — 한글·숫자 이름은 이름 스티커를 건너뛰고 보고한다.
      return { skipped: "아트 알파벳은 대문자 A-Z 뿐 — \"" + stickerName + "\" 은 이름·데코 없이 사진만" };
    }
    if (spec.cellW > binW) {
      var fitMm = _letterUnitToFit(spec, binW);
      if (fitMm < LETTER_UNIT_MIN_MM) {
        return { skipped: "이름이 너무 길어 " + LETTER_UNIT_MIN_MM + "mm 유닛으로도 폭 " +
          Math.round(binW / MM_TO_PT) + "mm 에 안 들어감 — 이름·데코 없이 사진만" };
      }
      _letterBlockResize(spec, fitMm);
    }
    spec.isAlphabetBlock = true;
    return spec;
  }

  // 1 · 4~6 → 1시트. 넘치면 시트 수를 올리고 **균등 분할** (8 → 4+4, 7 → 4+3). 앞에서부터 순서대로.
  function _rangeDeal(pairsArg) {
    var sheets = [], n = pairsArg.length;
    var count = Math.ceil(n / RANGE_PER_SHEET), per = Math.ceil(n / count), i = 0;
    while (i < n) {
      var chunk = [];
      for (var j = 0; j < per && i < n; j++, i++) chunk.push(pairsArg[i]);
      sheets.push(chunk);
    }
    return sheets;
  }

  // 큰 레터 이름 스펙 — 아트 알파벳 유닛(retro 16mm · 스타일 표 unitMm), 폭 상한 안으로 유닛을 낮춘다. null = 이름 없음/아트 불가.
  function _rangeHeroSpec(stickerName, maxWPt, styleKey) {
    var style = _nameStyle(styleKey);
    if (!style) throw new Error("알 수 없는 이름 스타일: " + styleKey);
    var spec = _letterBlockSpec(stickerName, style.unitMm, "ALPHA_HERO", styleKey);
    if (!spec || !spec.isArt) return null;
    if (spec.cellW > maxWPt) {
      var fitMm = _letterUnitToFit(spec, maxWPt);
      if (fitMm < LETTER_UNIT_MIN_MM) return null;
      _letterBlockResize(spec, fitMm);
    }
    spec.isAlphabetBlock = true;
    return spec;
  }

  function _rangeMinCount(counts) {
    var lo = counts[0];
    for (var i = 1; i < counts.length; i++) if (counts[i] < lo) lo = counts[i];
    return lo;
  }

  function _rangeSpread(counts) {
    var lo = counts[0], hi = counts[0];
    for (var i = 1; i < counts.length; i++) {
      if (counts[i] < lo) lo = counts[i];
      if (counts[i] > hi) hi = counts[i];
    }
    return hi - lo;
  }

  // ═════════════════════════════════════════════════════════
  //  RANGE 배치 엔진 v3 — "같은 면적" 행 조판 (2026-09-13, 사용자 결정)
  //  · 크기 = 면적 등급. "1″" 은 1×1인치만큼의 면적(645mm²)이고, 셀은 사진 비율대로 w = √(A·a), h = √(A/a).
  //    최장변은 RANGE_LONG_CAP_MM 에서 자른다(전신 사진). 정사각 사진은 예전과 같은 25.4/31.75mm 가 된다.
  //  · 보장: 사진마다 두 등급 각 1장 이상(가능하면 — 못 넣으면 coverageMissing 으로 보고), 사진별 최소 RANGE_MIN_PER_PHOTO,
  //    개수 차이 ≤ RANGE_SPREAD_MAX.
  //  · 행 = 높이가 비슷한 셀끼리(등급별로 시작, 이상치는 가까운 군으로), 아랫선 정렬, **양끝 맞춤**(남는 폭을 간격에 균등 분배).
  //    행은 최소 RANGE_ROW_FILL_MIN 만큼 차야 한다 — 그보다 성기면 그 조합은 버린다. 열 정렬·칸 비우기는 없다.
  //  · 이름(큰 레터, 위 가운데) 양옆: 이름 중간 높이까지 올라오는 세로 셀이 있으면 양쪽에 세우고(flank), 이름 아래 홈에 한 행을 넣는다.
  //  · 데코(RANGE_DECO_SIZE_MM)는 행에 자리를 예약해 넣는다 — 칸을 비우지 않는다. 행마다 최대 2개, 양끝·가운데를 번갈아.
  //  · 탐색 = (flank 여부) × (위 군 행 수) × (아래 군 행 수) × (데코 분배 5종) 을 전부 만들어 비교. 결정적, 수백 조합.
  //  좌표 = body 좌상단 원점, y 아래로, 단위 pt. 순수 ES3, Adobe API 없음. Node 검증 tests/range_layout_test.js.
  // ═════════════════════════════════════════════════════════

  // 면적 등급 sideMm 의 셀 (mm). 비율 a = w/h. 최장변이 capMm 를 넘으면 그 변을 cap 에 맞추고 면적은 줄어든다.
  function _rangeCell(aspect, sideMm, capMm) {
    if (!(aspect > 0) || !isFinite(aspect)) aspect = 1;
    var w = sideMm * Math.sqrt(aspect), h = sideMm / Math.sqrt(aspect);
    if (h > capMm) { h = capMm; w = capMm * aspect; }
    if (w > capMm) { w = capMm; h = capMm / aspect; }
    return { w: w, h: h };
  }

  // 타입 = 디자인 × 등급 (pt). typeIndex = d * 등급수 + c — 검증·감사가 같은 식을 쓴다.
  function _rangeTypes(pairsArg, sizes, capMm) {
    var types = [];
    for (var d = 0; d < pairsArg.length; d++) {
      for (var c = 0; c < sizes.length; c++) {
        var cell = _rangeCell(pairsArg[d].aspect, sizes[c], capMm);
        types.push({ d: d, c: c, w: cell.w * MM_TO_PT, h: cell.h * MM_TO_PT, sizeMm: sizes[c], typeIndex: d * sizes.length + c });
      }
    }
    return types;
  }

  function _rangeMedian(list, types) {
    if (!list.length) return 0;
    var hs = [];
    for (var i = 0; i < list.length; i++) hs.push(types[list[i]].h);
    hs.sort(function (a, b) { return a - b; });
    var m = hs.length >> 1;
    return (hs.length % 2) ? hs[m] : (hs[m - 1] + hs[m]) / 2;
  }

  // 높이군. 등급별(큰 등급이 0 = 위)로 시작해 중앙값을 재고, 타입마다 중앙값이 더 가까운 군으로 한 번 옮긴다 —
  // 전신 사진의 작은 등급(41mm)은 정사각 사진의 큰 등급(34~39mm)과 한 행이 어울린다.
  function _rangeGroups(types, classes) {
    var init = [], medians = [], out = [], g, i;
    for (g = 0; g < classes; g++) { init.push([]); out.push([]); }
    for (i = 0; i < types.length; i++) init[classes - 1 - types[i].c].push(i);
    for (g = 0; g < classes; g++) medians.push(_rangeMedian(init[g], types));
    for (i = 0; i < types.length; i++) {
      var best = classes - 1 - types[i].c, bestD = Math.abs(types[i].h - medians[best]);
      for (g = 0; g < classes; g++) {
        if (!init[g].length) continue;
        var dist = Math.abs(types[i].h - medians[g]);
        if (dist < bestD - EPS) { best = g; bestD = dist; }
      }
      out[best].push(i);
    }
    return out;
  }

  function _rangeRotated(list, by) {
    if (!list.length) return [];
    var n = list.length, k = ((by % n) + n) % n, out = [];
    for (var i = 0; i < n; i++) out.push(list[(i + k) % n]);
    return out;
  }

  function _rangeKeyLess(a, b) {
    for (var i = 0; i < a.length; i++) {
      if (a[i] < b[i]) return true;
      if (a[i] > b[i]) return false;
    }
    return false;
  }

  // 데코를 행에 나누는 계획. 반환 = 행 index(이름 합성 행 포함, 0부터) → 데코 수. 행당 최대 2.
  //  1 앞 행부터 균등 · 2 뒤 행부터 균등 · 3 행마다 1개 · 4 합성 행까지 포함해 균등 · 0 없음
  function _rangeDecoQuota(plan, totalRows, hasMid, want) {
    var quota = [], i;
    for (i = 0; i < totalRows; i++) quota.push(0);
    if (!want || plan === 0) return quota;
    var first = (hasMid && plan !== 4) ? 1 : 0, hosts = totalRows - first;
    if (hosts <= 0) return quota;
    if (plan === 3) {
      for (i = first; i < totalRows && want > 0; i++) { quota[i] = 1; want--; }
      return quota;
    }
    var base = Math.floor(want / hosts), extra = want - base * hosts;
    if (base > 2) { base = 2; extra = 0; }
    for (i = 0; i < hosts; i++) {
      var k = base;
      if (plan === 2 ? (i >= hosts - extra) : (i < extra)) k++;
      if (k > 2) k = 2;
      quota[first + i] = k;
    }
    return quota;
  }

  // 데코 자리 (사진 목록에 끼워 넣는 index, 오름차순). 1개: 홀수 행 오른쪽 끝 · 짝수 행 왼쪽 끝.
  // 2개: 홀수 행 왼쪽 끝 + 오른쪽 1/3 지점 · 짝수 행 왼쪽 1/3 지점 + 오른쪽 끝 — 행마다 자리가 바뀌어 위아래로 겹치지 않는다.
  function _rangeDecoPositions(k, n, rowIndex) {
    if (k <= 0) return [];
    var odd = (rowIndex % 2) === 1;
    if (k === 1) return [odd ? n : 0];
    var third = Math.floor(n / 3), twoThird = Math.ceil(2 * n / 3);
    if (odd) return [0, twoThird];
    return [third, n];
  }

  // 행 하나 채우기. 남은 폭에 들어가는 타입 중 (아직 없는 타입 먼저, 그 디자인 장수 ↑, 그 타입 장수 ↑, 왼쪽 이웃과 같은 디자인, 윗줄 같은 자리와
  // 같은 디자인, 순서) 로 고른다. decoK 개의 데코 자리를 먼저 예약한다. 사진 폭이 ctx.fillMin 미만이면 null.
  // maxH > 0 이면 그보다 높은 타입은 빼고 채운다 (variant.cap — 위 군의 두 번째 행부터 가장 높은 셀을 빼 행 높이를 아낀다).
  function _rangeFillRow(ctx, group, avail, decoK, rowIndex, counts, typeCount, prevItems, maxH) {
    var types = ctx.types, gap = ctx.gap, items = [], used = 0, i;
    var reserve = decoK * (ctx.decoW + gap);
    if (decoK > 0 && reserve > avail * 0.5) { decoK = 0; reserve = 0; }
    var photoAvail = avail - reserve;
    var order = _rangeRotated(group, ctx.rotate);
    while (true) {
      var best = -1, bestKey = null;
      for (i = 0; i < order.length; i++) {
        var t = order[i], tp = types[t];
        if (maxH > 0 && tp.h > maxH + EPS) continue;
        var need = (items.length ? gap : 0) + tp.w;
        if (used + need > photoAvail + EPS) continue;
        var prevD = items.length ? types[items[items.length - 1].t].d : -1;
        var aboveD = -1;
        if (prevItems && prevItems.length > items.length && !prevItems[items.length].deco) aboveD = types[prevItems[items.length].t].d;
        // 아직 한 장도 없는 타입(그 사진의 그 등급) 이 먼저 — "사진마다 두 등급" 을 반복분보다 앞에 둔다.
        var key = [typeCount[t] === 0 ? 0 : 1, counts[tp.d], typeCount[t], tp.d === prevD ? 1 : 0, tp.d === aboveD ? 1 : 0, i];
        if (best < 0 || _rangeKeyLess(key, bestKey)) { best = t; bestKey = key; }
      }
      if (best < 0) break;
      used += (items.length ? gap : 0) + types[best].w;
      items.push({ t: best, w: types[best].w, h: types[best].h, deco: false });
      counts[types[best].d]++; typeCount[best]++;
    }
    if (!items.length) return null;
    if (used < ctx.fillMin * photoAvail - EPS) return null;
    var h = 0;
    for (i = 0; i < items.length; i++) if (items[i].h > h) h = items[i].h;
    var pos = _rangeDecoPositions(decoK, items.length, rowIndex);
    for (i = pos.length - 1; i >= 0; i--) items.splice(pos[i], 0, { t: -1, w: ctx.decoW, h: ctx.decoW, deco: true });
    return { items: items, h: h, decos: pos.length };
  }

  // 이름 양옆 세로 셀 후보: 위 군에서 h ≥ 이름 중간 높이 + gap + 위 군 중앙 높이 이고, 이름 옆 여백에 폭이 들어가는 타입.
  // 가장 높은 것을 왼쪽에, 다른 디자인의 후보가 있으면 그것을 오른쪽에 (없으면 같은 타입 양쪽).
  function _rangeFlankTypes(ctx) {
    if (!ctx.hero) return null;
    var need = ctx.hero.h / 2 + ctx.gap + ctx.medianTop, cands = [], i;
    for (i = 0; i < ctx.groups[0].length; i++) {
      var t = ctx.groups[0][i];
      if (ctx.types[t].h + EPS >= need && ctx.types[t].w + ctx.gap <= (ctx.W - ctx.hero.w) / 2 + EPS) cands.push(t);
    }
    if (!cands.length) return null;
    cands.sort(function (a, b) { return (ctx.types[b].h - ctx.types[a].h) || (a - b); });
    var left = cands[0], right = cands[0];
    for (i = 1; i < cands.length; i++) if (ctx.types[cands[i]].d !== ctx.types[left].d) { right = cands[i]; break; }
    return [left, right];
  }

  function _rangeMinPhotoH(items) {
    var h = -1;
    for (var i = 0; i < items.length; i++) if (!items[i].deco && (h < 0 || items[i].h < h)) h = items[i].h;
    return h < 0 ? 0 : h;
  }

  // 조합 하나를 끝까지 만든다. variant = { flanks, rows:[위 군 행 수, 아래 군 행 수], decoPlan, cap }. 못 만들면 null.
  //  cap = 위 군에서 첫 행 이후의 행 높이 상한 index (0 = 제한 없음, 1 = 두 번째로 높은 셀까지) — 전신 2″ 셀이 행마다 들어가 시트를 다 먹지 않게.
  function _rangeCompose(ctx, variant) {
    var types = ctx.types, gap = ctx.gap, counts = [], typeCount = [], rows = [], i, g, r;
    for (i = 0; i < ctx.D; i++) counts.push(0);
    for (i = 0; i < types.length; i++) typeCount.push(0);
    var band = null, flankL = -1, flankR = -1, y = 0;
    if (ctx.hero) {
      band = { heroX: (ctx.W - ctx.hero.w) / 2, heroY: 0, heroW: ctx.hero.w, heroH: ctx.hero.h, h: ctx.hero.h, flanks: 0 };
      if (variant.flanks) {
        var fl = _rangeFlankTypes(ctx);
        if (!fl) return null;
        flankL = fl[0]; flankR = fl[1];
      }
    }
    var hasMid = flankL >= 0 ? 1 : 0;
    var totalRows = hasMid + variant.rows[0] + variant.rows[1];
    if (totalRows === 0) return null;
    var quota = _rangeDecoQuota(variant.decoPlan, totalRows, hasMid, ctx.decoWant);
    var capH = (variant.cap > 0 && ctx.groupHeights[0].length > variant.cap) ? ctx.groupHeights[0][variant.cap] : 0;
    var rowIndex = 0;
    if (hasMid) {
      var tL = types[flankL], tR = types[flankR];
      counts[tL.d]++; typeCount[flankL]++; counts[tR.d]++; typeCount[flankR]++;
      var midX0 = tL.w + gap, midAvail = ctx.W - tL.w - tR.w - 2 * gap;
      var mid = _rangeFillRow(ctx, ctx.groups[0], midAvail, quota[0], 0, counts, typeCount, null, 0);
      if (!mid) return null;
      var comp = ctx.hero.h + gap + mid.h;
      if (tL.h > comp) comp = tL.h;
      if (tR.h > comp) comp = tR.h;
      if (comp > ctx.H + EPS) return null;
      band.h = comp; band.flanks = 2;
      rows.push({ items: mid.items, x0: midX0, avail: midAvail, h: comp, top: 0, flankL: flankL, flankR: flankR });
      y = comp; rowIndex = 1;
    } else if (band) {
      y = ctx.hero.h;
    }
    for (g = 0; g < ctx.groups.length; g++) {
      for (r = 0; r < variant.rows[g]; r++) {
        if (!ctx.groups[g].length) return null;
        var prev = rows.length ? rows[rows.length - 1].items : null;
        var maxH = (g === 0 && (r > 0 || hasMid)) ? capH : 0;
        var row = _rangeFillRow(ctx, ctx.groups[g], ctx.W, quota[rowIndex], rowIndex, counts, typeCount, prev, maxH);
        if (!row) return null;
        var top = y + ((rows.length || band) ? gap : 0);
        if (top + row.h > ctx.H + EPS) return null;
        rows.push({ items: row.items, x0: 0, avail: ctx.W, h: row.h, top: top, flankL: -1, flankR: -1 });
        y = top + row.h; rowIndex++;
      }
    }
    if (_rangeMinCount(counts) < ctx.minPer || _rangeSpread(counts) > ctx.spreadMax) return null;
    var coverageMissing = 0;
    for (i = 0; i < types.length; i++) if (!typeCount[i]) coverageMissing++;
    // 세로 여백: 행 사이 간격에 균등 분배 (행당 상한). 나머지는 아래에 남는다.
    var leftover = ctx.H - y, nGaps = rows.length - 1, extraV = 0;
    if (nGaps > 0 && leftover > 0) {
      extraV = leftover / nGaps;
      if (extraV > RANGE_ROW_GAP_EXTRA_MAX_MM * MM_TO_PT) extraV = RANGE_ROW_GAP_EXTRA_MAX_MM * MM_TO_PT;
    }
    for (r = 1; r < rows.length; r++) rows[r].top += extraV * r;
    // 양끝 맞춤 → 셀 좌표
    var placed = [], decos = [], area = 0, maxSlack = 0, decoN = 0, summary = [];
    for (r = 0; r < rows.length; r++) {
      var rw = rows[r], items = rw.items, n = items.length, usedW = 0, rowDecos = 0;
      for (i = 0; i < n; i++) { usedW += items[i].w; if (items[i].deco) rowDecos++; }
      var slack = rw.avail - usedW - gap * (n - 1);
      if (slack < -EPS) return null;
      if (slack > maxSlack) maxSlack = slack;
      var gRow = n > 1 ? gap + slack / (n - 1) : gap;
      var x = n > 1 ? rw.x0 : rw.x0 + slack / 2;
      var baseline = rw.top + rw.h, minPh = _rangeMinPhotoH(items);
      for (i = 0; i < n; i++) {
        var it = items[i];
        if (it.deco) {
          decos.push({ x: x, y: baseline - minPh / 2 - it.h / 2, w: it.w, h: it.h, row: r,
                       payload: { base: "__DECO_" + (decoN + 1) + "__", isDeco: true, deco: DECO_ORDER[decoN % DECO_ORDER.length] } });
          decoN++;
        } else {
          var tp = types[it.t];
          placed.push({ x: x, y: baseline - tp.h, w: tp.w, h: tp.h, payload: ctx.pairs[tp.d], sizeMm: tp.sizeMm,
                        typeIndex: tp.typeIndex, cls: tp.c, row: r, flank: "", rotated: false });
          area += tp.w * tp.h;
        }
        x += it.w + gRow;
      }
      if (rw.flankL >= 0) {
        var fL = types[rw.flankL], fR = types[rw.flankR];
        placed.push({ x: 0, y: baseline - fL.h, w: fL.w, h: fL.h, payload: ctx.pairs[fL.d], sizeMm: fL.sizeMm,
                      typeIndex: fL.typeIndex, cls: fL.c, row: r, flank: "L", rotated: false });
        placed.push({ x: ctx.W - fR.w, y: baseline - fR.h, w: fR.w, h: fR.h, payload: ctx.pairs[fR.d], sizeMm: fR.sizeMm,
                      typeIndex: fR.typeIndex, cls: fR.c, row: r, flank: "R", rotated: false });
        area += fL.w * fL.h + fR.w * fR.h;
      }
      summary.push({ h: rw.h, top: rw.top, photos: n - rowDecos, decos: rowDecos, gapMm: gRow / MM_TO_PT, slackMm: slack / MM_TO_PT, mid: rw.flankL >= 0 });
    }
    return { placed: placed, decos: decos, band: band, counts: counts, typeCount: typeCount, area: area, rows: summary,
             coverageMissing: coverageMissing, decoShortfall: ctx.decoWant - decoN, leftover: leftover - extraV * nGaps,
             maxSlack: maxSlack, flanks: hasMid ? 2 : 0, variant: variant };
  }

  // 우선순위: 두 등급 미배정 ↓ → 이름 옆 세로 셀 있음 → 데코 부족(허용치 RANGE_DECO_SHORTFALL_OK 초과분) ↓ → 사진 장수 ↑
  //          → 데코 수 ↑ → 남는 세로 여백 ↓ → 가장 성긴 행의 남는 폭 ↓
  function _rangeComposeBetter(a, b) {
    if (!b) return true;
    if (a.coverageMissing !== b.coverageMissing) return a.coverageMissing < b.coverageMissing;
    if (a.flanks !== b.flanks) return a.flanks > b.flanks;
    var da = Math.max(0, a.decoShortfall - RANGE_DECO_SHORTFALL_OK), db = Math.max(0, b.decoShortfall - RANGE_DECO_SHORTFALL_OK);
    if (da !== db) return da < db;
    if (a.placed.length !== b.placed.length) return a.placed.length > b.placed.length;
    if (a.decos.length !== b.decos.length) return a.decos.length > b.decos.length;
    if (Math.abs(a.leftover - b.leftover) > EPS) return a.leftover < b.leftover;
    if (Math.abs(a.maxSlack - b.maxSlack) > EPS) return a.maxSlack < b.maxSlack;
    return false;
  }

  // 엔진과 별도로 셀 크기(면적 등급 식) · 수량 · 등급 포함 · 실제 박스 간격(사진·데코·이름)을 다시 검사한다.
  function _rangeValidate(placed, decos, band, pairsArg, sizes, capMm, binW, binH, gap, requireCoverage, rules) {
    var eps = 0.001 * MM_TO_PT, counts = [], coverage = [], boxes = [], i, j;
    var minPer = (rules && rules.minPer) ? rules.minPer : RANGE_MIN_PER_PHOTO;
    var spreadMax = (rules && rules.spreadMax) ? rules.spreadMax : RANGE_SPREAD_MAX;
    for (i = 0; i < pairsArg.length; i++) { counts[i] = 0; coverage[i] = {}; }
    for (i = 0; i < placed.length; i++) {
      var a = placed[i], design = -1, sizeIndex = -1;
      for (var p = 0; p < pairsArg.length; p++) if (a.payload === pairsArg[p]) design = p;
      for (var s = 0; s < sizes.length; s++) if (a.sizeMm === sizes[s]) sizeIndex = s;
      if (design < 0 || sizeIndex < 0) return "알 수 없는 사진 또는 크기";
      if (!isFinite(a.x) || !isFinite(a.y) || !isFinite(a.w) || !isFinite(a.h) || !(a.w > 0) || !(a.h > 0) ||
          a.x < -eps || a.y < -eps || a.x + a.w > binW + eps || a.y + a.h > binH + eps) return "박스가 시트 영역을 벗어남: " + a.payload.base;
      if (a.rotated) return "사진 회전 금지: " + a.payload.base;
      var cell = _rangeCell(a.payload.aspect, sizes[sizeIndex], capMm);
      if (Math.abs(a.w - cell.w * MM_TO_PT) > eps || Math.abs(a.h - cell.h * MM_TO_PT) > eps) return "면적 등급 셀과 다름: " + a.payload.base;
      if (a.typeIndex !== design * sizes.length + sizeIndex) return "사진·크기 타입 불일치: " + a.payload.base;
      counts[design]++; coverage[design]["$" + a.sizeMm] = true;
      boxes.push({ x: a.x, y: a.y, w: a.w, h: a.h, name: a.payload.base });
    }
    var nDecos = decos ? decos.length : 0;
    for (i = 0; i < nDecos; i++) {
      var dc = decos[i];
      if (!isFinite(dc.x) || !isFinite(dc.y) || !(dc.w > 0) || !(dc.h > 0) ||
          dc.x < -eps || dc.y < -eps || dc.x + dc.w > binW + eps || dc.y + dc.h > binH + eps) return "데코가 시트 영역을 벗어남";
      boxes.push({ x: dc.x, y: dc.y, w: dc.w, h: dc.h, name: "데코 " + dc.payload.deco });
    }
    if (band && band.heroW > 0) {
      if (band.heroX < -eps || band.heroY < -eps || band.heroX + band.heroW > binW + eps || band.heroY + band.heroH > binH + eps) return "이름이 시트 영역을 벗어남";
      boxes.push({ x: band.heroX, y: band.heroY, w: band.heroW, h: band.heroH, name: "이름" });
    }
    for (i = 0; i < boxes.length; i++) {
      for (j = 0; j < i; j++) {
        var ba = boxes[i], bb = boxes[j];
        var sepX = ba.x + ba.w + gap <= bb.x + eps || bb.x + bb.w + gap <= ba.x + eps;
        var sepY = ba.y + ba.h + gap <= bb.y + eps || bb.y + bb.h + gap <= ba.y + eps;
        if (!sepX && !sepY) return "박스 간격 " + (gap / MM_TO_PT) + "mm 미만: " + ba.name + " / " + bb.name;
      }
    }
    for (var photo = 0; photo < pairsArg.length; photo++) {
      if (counts[photo] < minPer) return "사진별 최소 수량 미달: " + pairsArg[photo].base;
      if (requireCoverage) for (var sz = 0; sz < sizes.length; sz++) if (!coverage[photo]["$" + sizes[sz]]) return "사진별 크기 누락: " + pairsArg[photo].base + " " + _inchStr(sizes[sz]);
    }
    if (_rangeSpread(counts) > spreadMax) return "사진별 개수 차이 초과";
    return "";
  }

  // 배치 입구. extras = { hero:{w,h} (pt) | null, decoMm, decoWant, candidate }. 이름이 없으면 데코도 없다.
  function _packRange(pairsArg, range, binW, binH, gap, extras) {
    var sizes = RANGE_SIZES_MM[range];
    if (!sizes) throw new Error("알 수 없는 범위: " + range);
    if (pairsArg.length < 1 || pairsArg.length > RANGE_PER_SHEET) throw new Error("시트당 사진은 1~" + RANGE_PER_SHEET + "개입니다.");
    if (!(binW > 0) || !(binH > 0) || !(gap >= 0) || !isFinite(binW + binH + gap)) throw new Error("유효하지 않은 시트 영역 또는 간격");
    if (!extras) extras = {};
    var start = new Date().getTime();
    var capMm = RANGE_LONG_CAP_MM[range];
    var types = _rangeTypes(pairsArg, sizes, capMm);
    var groups = _rangeGroups(types, sizes.length);
    var hero = (extras.hero && extras.hero.w > 0 && extras.hero.h > 0) ? { w: extras.hero.w, h: extras.hero.h } : null;
    var decoW = (extras.decoMm > 0 ? extras.decoMm : 0) * MM_TO_PT;
    var ctx = { pairs: pairsArg, D: pairsArg.length, types: types, groups: groups, W: binW, H: binH, gap: gap, hero: hero,
                decoW: decoW, decoWant: (hero && decoW > 0 && extras.decoWant > 0) ? extras.decoWant : 0,
                rotate: extras.candidate ? extras.candidate : 0 };
    ctx.medianTop = _rangeMedian(groups[0], types);
    ctx.groupHeights = [];
    for (var gh = 0; gh < groups.length; gh++) ctx.groupHeights.push(_rangeDistinctHeights(groups[gh], types));
    ctx.fillMin = RANGE_ROW_FILL_MIN; ctx.minPer = RANGE_MIN_PER_PHOTO; ctx.spreadMax = RANGE_SPREAD_MAX;
    var found = _rangeSearch(ctx), best = found.best, tried = found.tried, relaxed = false;
    if (!best) {
      // 정상 규칙으로는 아무 조합도 안 들어간다 (Large 의 큰 셀, 세로 셀뿐인 전신 사진). 완화 규칙으로 다시 찾고 ⚠ 로 남긴다.
      ctx.fillMin = RANGE_ROW_FILL_RELAX; ctx.minPer = RANGE_MIN_PER_PHOTO_RELAX; ctx.spreadMax = RANGE_SPREAD_MAX_RELAX;
      found = _rangeSearch(ctx); best = found.best; tried += found.tried; relaxed = true;
    }
    if (!best) throw new Error("면적 등급 행 조판이 시트에 들어가지 않습니다 (사진 " + pairsArg.length + "장 · " + RANGE_LABELS[range] + "). 시트 영역과 사진 비율을 확인하세요.");
    var rules = { minPer: ctx.minPer, spreadMax: ctx.spreadMax, relaxed: relaxed };
    var error = _rangeValidate(best.placed, best.decos, best.band, pairsArg, sizes, capMm, binW, binH, gap, best.coverageMissing === 0, rules);
    if (error) throw new Error("배치 검증 실패: " + error);
    best.fill = best.area / (binW * binH);
    best.minCount = _rangeMinCount(best.counts); best.spread = _rangeSpread(best.counts);
    best.method = "rows"; best.runs = tried; best.ms = new Date().getTime() - start; best.capMm = capMm; best.groups = groups; best.relaxed = relaxed; best.rules = rules;
    return best;
  }

  // 군의 서로 다른 셀 높이, 높은 순 (variant.cap 의 상한 후보)
  function _rangeDistinctHeights(list, types) {
    var hs = [], i, j;
    for (i = 0; i < list.length; i++) {
      var h = types[list[i]].h, dup = false;
      for (j = 0; j < hs.length; j++) if (Math.abs(hs[j] - h) <= EPS) { dup = true; break; }
      if (!dup) hs.push(h);
    }
    hs.sort(function (a, b) { return b - a; });
    return hs;
  }

  // 완전 열거: (flank) × (위 군 행 수) × (아래 군 행 수) × (데코 분배) × (위 군 행 높이 상한). 최선과 시도 수를 돌려준다.
  function _rangeSearch(ctx) {
    var flankOptions = ctx.hero ? [true, false] : [false];
    var decoPlans = ctx.decoWant > 0 ? [1, 2, 3, 4, 0] : [0];
    var caps = ctx.groupHeights[0].length > 1 ? [0, 1] : [0];
    var best = null, tried = 0;
    for (var f = 0; f < flankOptions.length; f++) {
      for (var n0 = 0; n0 <= RANGE_MAX_ROWS; n0++) {
        for (var n1 = 0; n1 <= RANGE_MAX_ROWS; n1++) {
          if (n0 + n1 === 0 && !flankOptions[f]) continue;
          for (var dp = 0; dp < decoPlans.length; dp++) {
            for (var cp = 0; cp < caps.length; cp++) {
              var res = _rangeCompose(ctx, { flanks: flankOptions[f], rows: [n0, n1], decoPlan: decoPlans[dp], cap: caps[cp] });
              tried++;
              if (res && _rangeComposeBetter(res, best)) best = res;
            }
          }
        }
      }
    }
    return { best: best, tried: tried };
  }

  // "1in²·1.25in² (정사각 환산 · 최장변 2in)"
  // ═════════════════════════════════════════════════════════
  //  COMPOSED 엔진 v2 (2026-09-16) — 사진 6장 구성 시트. 순수 ES3, Adobe API 없음.
  //  좌표·치수 단위는 **mm** (입구 _packComposed 가 pt ↔ mm 를 바꾼다). y 는 아래로 증가, 원점 = body 좌상단.
  //  설계 규칙: ① 크기 = 인치 사다리의 **긴 변** + 실제 칼선 비율 (2.5″ 는 언제나 63.5mm)
  //  ② 등급별 장수 = 면적 배분(레퍼런스 실측 비중) ③ **큰 것부터** 놓는다 — 앞 COMPOSED_SPREAD_COUNT 장은
  //  서로 멀리(분산), 나머지는 빈틈에 밀착 ④ 같은 사진은 떨어뜨린다 ⑤ 셀 = 사진 + 2×rim(흰 테두리)
  //  ⑥ 충돌은 사각형(셀) + 기존 gap ⑦ 결정적 — 난수도 변형 탐색도 없다(한 판).
  //  Node 검증 tests/range_composed_test.js.
  // ═════════════════════════════════════════════════════════

  function _composedDist(ax, ay, bx, by) {
    var dx = ax - bx, dy = ay - by;
    return Math.sqrt(dx * dx + dy * dy);
  }

  // Composed 의 흰 테두리(mm) = 다이얼로그 "칼선 여백". 하나의 값이 두 일을 한다:
  //   ① 칼선을 셀 안쪽으로 이만큼 들여 놓고 ② 나중에 칼선을 이만큼 바깥으로 오프셋해도 이웃과 gap 이 남는다.
  function _composedRimMm(options) {
    return (options && options.cutMarginMm > 0) ? options.cutMarginMm : 0;
  }

  // 셀 = 등급(긴 변 인치) × 실제 칼선 비율, 짧은 변 하한, + 2×rim. aspect = w/h.
  // art = 실제 사진(칼선) 박스, w/h = 그걸 감싼 셀. 칼선은 art 에 맞추고 rim 은 이웃과의 여유다.
  function _composedCell(aspect, inch, rim) {
    var lng = inch * 25.4, w, h, shortSide, k;
    if (aspect >= 1) { w = lng; h = lng / aspect; }
    else { h = lng; w = lng * aspect; }
    shortSide = Math.min(w, h);
    if (shortSide < COMPOSED_MIN_SHORT_MM) {
      k = COMPOSED_MIN_SHORT_MM / shortSide;
      w = w * k;
      h = h * k;
    }
    return { w: w + 2 * rim, h: h + 2 * rim, artW: w, artH: h };
  }

  // ── 사진 종류 (순수 계산) ─────────────────────────────────────────
  function _composedTypeIndex(key) {
    for (var t = 0; t < COMPOSED_SHOT_TYPES.length; t++) if (COMPOSED_SHOT_TYPES[t].key === key) return t;
    return -1;
  }

  // 종류의 허용 등급 (COMPOSED_GRADES_IN 순서의 true/false). 모르는 종류·미분류 = 전부 허용.
  function _composedTypeWindow(key) {
    var w = [], g, t = _composedTypeIndex(key), v, any = false;
    for (g = 0; g < COMPOSED_GRADES_IN.length; g++) {
      v = COMPOSED_GRADES_IN[g];
      if (t < 0) w.push(true);
      else w.push(v >= COMPOSED_SHOT_TYPES[t].minIn - 1e-9 && v <= COMPOSED_SHOT_TYPES[t].maxIn + 1e-9);
      if (w[g]) any = true;
    }
    if (!any) { for (g = 0; g < w.length; g++) w[g] = true; }   // 표가 사다리와 안 맞으면 막지 않는다
    return w;
  }

  function _composedTypeLabel(key) {
    var t = _composedTypeIndex(key);
    if (t < 0) return "미분류 0.75~2.5\"";
    return COMPOSED_SHOT_TYPES[t].label + " " + COMPOSED_SHOT_TYPES[t].minIn + "~" + COMPOSED_SHOT_TYPES[t].maxIn + "\"";
  }

  // 페어 이름(…_01_SML) 끝의 크기 표시 → { token, key }. 표시가 없으면 null — 그 사진은 자동 판별로 간다.
  function _composedNameType(base) {
    var m = String(base || "").match(COMPOSED_NAME_TOKEN_RE);
    if (!m) return null;
    var token = m[1].toUpperCase();
    return COMPOSED_NAME_TYPES[token] ? { token: token, key: COMPOSED_NAME_TYPES[token] } : null;
  }

  // 얼굴 측정 앱의 결과 한 줄 "ok|얼굴수|x,y,w,h|사람수|동물수" → 객체. 형식이 틀리면 null.
  function _composedParseProbe(s) {
    if (!s) return null;
    var p = String(s).split("|"), box, faceH = 0;
    if (p.length !== 5) return null;
    if (p[2] !== "-") {
      box = p[2].split(",");
      if (box.length !== 4) return null;
      faceH = parseFloat(box[3]);
      if (!isFinite(faceH) || faceH < 0 || faceH > 1.01) return null;
    }
    var faces = parseInt(p[1], 10), humans = parseInt(p[3], 10), animals = parseInt(p[4], 10);
    if (!isFinite(faces) || !isFinite(humans) || !isFinite(animals)) return null;
    return { ok: p[0] === "ok", faces: faces, faceH: faceH, humans: humans, animals: animals };
  }

  // 자동 판별. rec = _composedParseProbe 결과, relH = 칼선 높이 ÷ 캔버스 높이 (모르면 1).
  // 반환 { key, confirm(운영자가 봐야 함), note(확인 창·메시지 표시) }.
  function _composedClassify(rec, relH) {
    if (!rec || !rec.ok) return { key: COMPOSED_TYPE_NONE, confirm: true, note: "측정 안 됨" };
    var people = Math.max(rec.faces, rec.humans);
    if (rec.faces === 0) {
      if (rec.animals > 0) return { key: "petBody", confirm: true, note: "얼굴 없음 · 동물" };
      if (people >= COMPOSED_TYPE_GROUP_PEOPLE) return { key: "group", confirm: true, note: "얼굴 없음 · 사람 " + people + "명" };
      return { key: "full", confirm: true, note: "얼굴 없음" };
    }
    if (people >= COMPOSED_TYPE_GROUP_PEOPLE) return { key: "group", confirm: false, note: people + "명" };
    var frac = rec.faceH / ((relH > 0) ? relH : 1);
    var note = "얼굴 " + Math.round(frac * 100) + "%";
    if (frac >= COMPOSED_TYPE_FACE_MIN) return { key: "face", confirm: false, note: note };
    if (frac >= COMPOSED_TYPE_UPPER_MIN) return { key: "upper", confirm: false, note: note };
    return { key: "full", confirm: false, note: note };
  }

  // 레퍼런스 면적 비중을 한 사진의 범위(연속 등급) 위에 다시 펼친다 — 범위의 가장 큰 등급 = 레퍼런스 맨 앞,
  // 가장 작은 등급 = 맨 끝, 사이는 선형 보간. 합 = 1. 사다리 전체(미분류)면 레퍼런스 그대로다.
  // 사다리 기준으로 잘라 쓰면 전신 범위에선 가장 작은 등급이 면적 55% 를 가져가 한 크기로 몰렸다.
  function _composedWindowProfile(win) {
    var G = COMPOSED_GRADES_IN.length, lo = -1, hi = -1, g, k, p, q, f, v, sum = 0, out = [];
    for (g = 0; g < G; g++) {
      out.push(0);
      if (win[g]) { if (lo < 0) lo = g; hi = g; }
    }
    if (lo < 0) return out;
    k = hi - lo + 1;
    for (g = lo; g <= hi; g++) {
      if (!win[g]) continue;
      p = (k === 1) ? 0 : (g - lo) / (k - 1);
      q = p * (G - 1);
      f = Math.floor(q);
      if (f >= G - 1) v = COMPOSED_GRADE_SHARE[G - 1];
      else v = COMPOSED_GRADE_SHARE[f] + (COMPOSED_GRADE_SHARE[f + 1] - COMPOSED_GRADE_SHARE[f]) * (q - f);
      out[g] = v;
      sum += v;
    }
    for (g = 0; g < G; g++) out[g] = (sum > 0) ? out[g] / sum : 0;
    return out;
  }

  // 사진당 같은 등급 상한 — 표는 6장 기준이라, 사진이 적은 시트는 그만큼 늘려야 시트가 찬다 (1장이면 6배).
  // 시트 전체 등급 상한(GRADE_MAX)은 그대로라 한 크기로 몰리지는 않는다.
  function _composedPerPhotoMax(n) {
    var k = COMPOSED_PER_SHEET / Math.max(1, Math.min(n, COMPOSED_PER_SHEET)), out = [], g;
    for (g = 0; g < COMPOSED_PER_PHOTO_MAX.length; g++) out.push(Math.ceil(COMPOSED_PER_PHOTO_MAX[g] * k - 1e-9));
    return out;
  }

  // 같은 사진 거리 기준(추가 40 · 채움 30 · 벌점 45mm)의 배율 — 사진이 적으면 같은 사진이 이웃하는 게 당연하다.
  function _composedSameScale(n) {
    return Math.max(1, Math.min(n, COMPOSED_PER_SHEET)) / COMPOSED_PER_SHEET;
  }

  // 종류 범위의 가장 큰 인치 (미분류 = 사다리 최대).
  function _composedTypeMax(key) {
    var w = _composedTypeWindow(key);
    for (var g = 0; g < COMPOSED_GRADES_IN.length; g++) if (w[g]) return COMPOSED_GRADES_IN[g];
    return COMPOSED_GRADES_IN[0];
  }

  // 크기 직접 고르기 (2026-09-16 사용자: 주문 보드에서 사진마다 0.75~2.5″ 안의 최소·최대를 보면서 정한다).
  // pair.sizeRange = [최소, 최대] 인치가 있으면 종류 범위 대신 쓴다 (시트 나누기·배치·검사 모두). 없으면 종류 범위.
  // [최소, 최대] → 정리된 값. 둘 다 사다리 값이고 최소 ≤ 최대여야 한다. 아니면 null.
  function _composedSizeRange(raw) {
    var lo = -1, hi = -1, g;
    if (!raw || !(raw instanceof Array) || raw.length !== 2) return null;
    if (typeof raw[0] !== "number" || typeof raw[1] !== "number") return null;
    for (g = 0; g < COMPOSED_GRADES_IN.length; g++) {
      if (COMPOSED_GRADES_IN[g] === raw[0]) lo = raw[0];
      if (COMPOSED_GRADES_IN[g] === raw[1]) hi = raw[1];
    }
    if (lo < 0 || hi < 0 || lo > hi) return null;
    return [lo, hi];
  }

  // 장수 상한 (2026-09-17 사용자: "사진 개수도 제한할 수 있으면 좋겠다" — 주문 보드에서 사진마다 정한다).
  // pair.maxCopies = 그 사진이 한 시트에서 넘지 않을 장수. 1~COMPOSED_COPIES_MAX 의 정수여야 하고, 아니면 null.
  // 비었으면(없음·0) 상한 없음 = 엔진이 정한다.
  function _composedCopyCap(raw) {
    if (typeof raw !== "number" || !isFinite(raw) || Math.floor(raw) !== raw) return null;
    if (raw < 1 || raw > COMPOSED_COPIES_MAX) return null;
    return raw;
  }

  // [최소, 최대] → 등급별 쓸 수 있음 (종류 창과 같은 모양).
  function _composedRangeWindow(range) {
    var w = [];
    for (var g = 0; g < COMPOSED_GRADES_IN.length; g++) w.push(COMPOSED_GRADES_IN[g] >= range[0] && COMPOSED_GRADES_IN[g] <= range[1]);
    return w;
  }

  // 장수 맞추기에서 쓰는 종류 범위 [최소, 최대] — 큰 사진만 최소가 한 칸 작다 (COMPOSED_BALANCE_MIN_IN). 모르는 종류 = null.
  function _composedBalanceRange(key) {
    var t = _composedTypeIndex(key), lo;
    if (t < 0) return null;
    lo = COMPOSED_SHOT_TYPES[t].minIn;
    if (COMPOSED_BALANCE_MIN_IN.hasOwnProperty(key) && COMPOSED_BALANCE_MIN_IN[key] < lo) lo = COMPOSED_BALANCE_MIN_IN[key];
    return [lo, COMPOSED_SHOT_TYPES[t].maxIn];
  }

  function _composedBalanceWindow(key) {
    var r = _composedBalanceRange(key);
    return r ? _composedRangeWindow(r) : _composedTypeWindow(key);
  }

  // 장수 맞추기의 "작은 사진" — 쓸 수 있는 가장 큰 크기가 COMPOSED_BALANCE_SMALL_MAX_IN 이하 (얼굴·반려동물 얼굴). 작은 사진은 더 많아도 된다.
  function _composedBalanceSmall(win) {
    for (var g = 0; g < COMPOSED_GRADES_IN.length; g++) {
      if (win[g]) return COMPOSED_GRADES_IN[g] <= COMPOSED_BALANCE_SMALL_MAX_IN + 1e-9;
    }
    return false;
  }

  // 같은 종류(작은 사진끼리 · 나머지끼리) 안에서 가장 많은 사진과 가장 적은 사진의 장수 차이 — 큰 쪽. 장수 상한을 건 사진은 뺀다.
  // copies[i] = photos[i] 의 장수.
  function _composedBalanceGap(photos, copies) {
    var lo = [-1, -1], hi = [-1, -1], i, k, gap = 0;
    for (i = 0; i < photos.length; i++) {
      if (photos[i].maxCopies > 0) continue;
      k = _composedBalanceSmall(photos[i].window) ? 1 : 0;
      if (lo[k] < 0 || copies[i] < lo[k]) lo[k] = copies[i];
      if (copies[i] > hi[k]) hi[k] = copies[i];
    }
    for (k = 0; k < 2; k++) if (lo[k] >= 0 && hi[k] - lo[k] > gap) gap = hi[k] - lo[k];
    return gap;
  }

  // 배치 상태(ctx)에 놓인 사진 스티커 수.
  function _composedPhotoCount(ctx) {
    var c = 0, i;
    for (i = 0; i < ctx.copies.length; i++) c += ctx.copies[i];
    return c;
  }

  // 사진의 가장 큰 인치 (시트 나누기용) — 직접 고른 범위가 있으면 그 최대.
  function _composedPairMaxIn(pair) {
    var r = pair.sizeRange ? _composedSizeRange(pair.sizeRange) : null;
    return r ? r[1] : _composedTypeMax(pair.shotType || COMPOSED_TYPE_NONE);
  }

  // [0.75, 2.5] → 0.75~2.5"
  function _composedRangeLabel(range) {
    return range[0] + "~" + range[1] + "\"";
  }

  // 선택한 사진 n 장 → 시트들 [{ photos: [선택 index…], main: 선택 index }].
  // 시트 수 = ceil(n / COMPOSED_PER_SHEET), 시트마다 장수 차이 ≤ 1. 메인을 맨 앞에 두고 나머지는 범위 상한이 큰 사진부터
  // (같으면 선택 순서) **돌아가며** 나눈다 — 앞에서부터 자르면 파일명 순서(BIG → MED → SML)대로 큰 사진이 한 시트에 몰린다.
  // 각 시트의 메인 = 그 시트가 처음 받은 사진 (0번 시트는 운영자가 고른 메인). 시트 안의 사진은 선택 순서.
  function _composedDeal(maxIns, mainIndex) {
    var n = maxIns.length, order = [], i, j, tmp, sheets = [], k, count;
    if (n < 1) return sheets;
    count = Math.ceil(n / COMPOSED_PER_SHEET);
    for (i = 0; i < n; i++) if (i !== mainIndex) order.push(i);
    for (i = 1; i < order.length; i++) {
      tmp = order[i];
      j = i - 1;
      while (j >= 0 && maxIns[order[j]] < maxIns[tmp]) { order[j + 1] = order[j]; j--; }
      order[j + 1] = tmp;
    }
    if (mainIndex >= 0 && mainIndex < n) order.unshift(mainIndex);
    for (k = 0; k < count; k++) sheets.push({ photos: [], main: order[k] });
    for (i = 0; i < n; i++) sheets[i % count].photos.push(order[i]);
    for (k = 0; k < count; k++) sheets[k].photos.sort(function (a, b) { return a - b; });
    return sheets;
  }

  // 장수 계획 → 슬롯 목록 (큰 것부터). 네 단계, 매 장마다 셀 합이 시트 예산(PACK_BUDGET)을 넘지 않는지 본다.
  //  ① 메인 = 자기 범위의 가장 큰 등급 1장.
  //  ② 시트에서 쓸 수 있는 가장 큰 등급이 메인보다 크면(메인이 얼굴) 그 등급을 쓸 수 있는 첫 사진에게 1장 — 시트의 중심.
  //  ③ 균형 — 모든 사진이 COMPOSED_MIN_COPIES 장이 될 때까지, 적게 나온 사진부터 자기 범위의 작은 등급으로.
  //     이어서 쓸 수 있는 등급마다 한 장 이상 (사다리가 끊기지 않게).
  //     (이게 없으면 몸 사진은 큰 등급 한 장씩만 받고 얼굴 사진이 나머지를 다 가져간다 — 시뮬 실측 [1,6,1,5,1,5])
  //  ④ 면적 배분 — 등급별 목표 면적(사진마다 자기 범위에 펼친 레퍼런스 비중의 평균)에 가장 모자란 등급부터
  //     한 장씩, 그 등급을 쓸 수 있는 사진 중 **가장 적게 나온** 사진에게 (그 사진이 예산에 안 들어가면 그 등급은 건너뛴다 —
  //     여유 있는 사진에 몰아주면 장수가 벌어진다). 사진 박스 합이 ART_BUDGET 에 닿으면 멈춘다.
  // 사진당 같은 등급 상한(PER_PHOTO_MAX)과 등급 상한(GRADE_MAX ÷ 쓸 수 있는 비중)을 지킨다.
  // balance (장수 맞추기, 없으면 예전 그대로) — ③ 뒤부터 장수 상한을 건다: 같은 종류(작은 사진끼리 · 나머지끼리)는 가장 적은 사진보다
  //   1장까지만 많게, 작은 사진은 가장 적은 큰 사진의 COMPOSED_BALANCE_SMALL_TIMES 배까지. ④ 가 멈추면 가장 적게 나온 사진에게
  //   한 장 올리고(등급 상한은 안 보고 예산은 지킨다) ④ 를 다시 — 더 못 올릴 때까지.
  // 반환 { slots[], counts[] (등급별 장수) }.
  function _composedPlanSlots(photos, mainIndex, usableMm2, rim, spreadCount, dropCount, balance) {
    var G = COMPOSED_GRADES_IN.length, n = photos.length, g, i, k, r, perMax = _composedPerPhotoMax(n);
    var cells = [], elig = [], w = [], wSum = 0, target = [], gradeCap = [], avgArt = [];
    for (i = 0; i < n; i++) {
      cells.push([]);
      for (g = 0; g < G; g++) cells[i].push(_composedCell(photos[i].aspect, COMPOSED_GRADES_IN[g], rim));
    }
    var prof = [], areaK = [];
    for (i = 0; i < n; i++) prof.push(_composedWindowProfile(photos[i].window));
    // 맞물림 — 윤곽이 있는 사진은 칼선 박스 중 윤곽 밖 넓이의 일부를 되찾는다고 보고 넓이를 줄여 센다 (없으면 1 — 예전 계획 그대로).
    for (i = 0; i < n; i++) areaK.push(photos[i].areaK > 0 ? photos[i].areaK : 1);
    for (g = 0; g < G; g++) {
      var e = 0, sa = 0, ws = 0;
      for (i = 0; i < n; i++) {
        if (!photos[i].window[g]) continue;
        e++;
        sa += cells[i][g].artW * cells[i][g].artH * areaK[i];
        ws += prof[i][g];
      }
      elig.push(e);
      avgArt.push(e ? sa / e : 0);
      w.push(ws / n);
      wSum += w[g];
    }
    var artBudget = COMPOSED_ART_BUDGET * usableMm2, cap = COMPOSED_PACK_BUDGET * usableMm2;
    for (g = 0; g < G; g++) {
      target.push(wSum > 0 ? w[g] / wSum * artBudget : 0);
      gradeCap.push(wSum > 0 ? Math.min(Math.ceil(COMPOSED_GRADE_MAX[g] * (w[g] / wSum) / COMPOSED_GRADE_SHARE[g] - 1e-9),
                                        elig[g] * perMax[g]) : 0);
    }
    var slots = [], copies = [], per = [], counts = [], artByGrade = [], cellSum = 0, artSum = 0, fillPhase = false;
    for (i = 0; i < n; i++) { copies.push(0); per.push([]); for (g = 0; g < G; g++) per[i].push(0); }
    for (g = 0; g < G; g++) { counts.push(0); artByGrade.push(0); }
    // 사진별 장수 상한 (주문 보드에서 정한 값, 0 = 없음).
    function copyCap(p) { return photos[p].maxCopies > 0 ? photos[p].maxCopies : 1e9; }
    // 장수 맞추기 — 작은 사진 = 쓸 수 있는 가장 큰 크기가 COMPOSED_BALANCE_SMALL_MAX_IN 이하 (얼굴·반려동물 얼굴).
    var balPhase = false, isSmall = [], anyReg = false;
    for (i = 0; i < n; i++) {
      isSmall.push(_composedBalanceSmall(photos[i].window));
      if (!isSmall[i]) anyReg = true;
    }
    // 가장 적은 장수 (장수 상한에 닿은 사진은 뺀다). small: true = 작은 사진만 · false = 나머지만 · null = 전부. 없으면 -1.
    function lowOf(small) {
      var lo = -1, p;
      for (p = 0; p < n; p++) {
        if (copies[p] >= copyCap(p)) continue;
        if (small !== null && isSmall[p] !== small) continue;
        if (lo < 0 || copies[p] < lo) lo = copies[p];
      }
      return lo;
    }
    function balOk(p) {
      var loSame, loReg, loSmall;
      if (!balance || !balPhase) return true;
      loSame = lowOf(isSmall[p]);
      if (copies[p] + 1 > loSame + 1) return false;                         // 같은 종류끼리 1장 차이 안
      if (isSmall[p]) {
        loReg = lowOf(false);
        if (anyReg && loReg >= 0 && copies[p] + 1 > Math.max(loReg + 1, COMPOSED_BALANCE_SMALL_TIMES * loReg)) return false;
      } else {
        loSmall = lowOf(true);
        if (loSmall >= 0 && copies[p] + 1 > loSmall + 1) return false;      // 큰 사진이 작은 사진보다 많아지지 않게
      }
      return true;
    }
    function canAdd(p, gg) {
      var c = cells[p][gg];
      return photos[p].window[gg] && per[p][gg] < perMax[gg] && counts[gg] < gradeCap[gg] &&
             copies[p] < copyCap(p) && cellSum + c.w * c.h * areaK[p] <= cap + 1e-9 && balOk(p);
    }
    // 균형 올리기용 — 등급 상한(gradeCap)은 안 본다. 예산(셀 · 사진 박스)과 사진당 같은 등급 상한은 지킨다.
    function canAddLoose(p, gg) {
      var c = cells[p][gg];
      return photos[p].window[gg] && per[p][gg] < perMax[gg] && copies[p] < copyCap(p) &&
             cellSum + c.w * c.h * areaK[p] <= cap + 1e-9 && artSum < artBudget;
    }
    function add(p, gg) {
      var c = cells[p][gg];
      slots.push({ grade: gg, inch: COMPOSED_GRADES_IN[gg], photo: photos[p].index, seq: slots.length, fill: fillPhase });
      copies[p]++;
      per[p][gg]++;
      counts[gg]++;
      artByGrade[gg] += c.artW * c.artH * areaK[p];
      artSum += c.artW * c.artH * areaK[p];
      cellSum += c.w * c.h * areaK[p];
    }
    // 적게 나온 사진 먼저. 동률이면 입력 순 — 단 메인은 이미 가장 큰 조각을 가졌으니 **맨 뒤** (큰 두 자리가 같은 사진이 되지 않게).
    function fewest(gg) {
      var best = -1, low = -1, p;
      for (p = 0; p < n; p++) {
        // 상한에 닿은 사진은 기준(low)에서도 뺀다 — 안 그러면 그 사진이 가장 적다는 이유로 다른 사진까지 못 넣는다.
        if (!photos[p].window[gg] || per[p][gg] >= perMax[gg] || copies[p] >= copyCap(p)) continue;
        if (low < 0 || copies[p] < low) low = copies[p];
      }
      for (p = 0; p < n; p++) {
        if (copies[p] > low || !canAdd(p, gg)) continue;
        if (best < 0 || copies[p] < copies[best] || (copies[p] === copies[best] && best === mainIndex && p !== mainIndex)) best = p;
      }
      return best;
    }
    // ① 메인
    var gMain = -1;
    for (g = 0; g < G; g++) if (photos[mainIndex].window[g]) { gMain = g; break; }
    if (gMain >= 0 && canAdd(mainIndex, gMain)) add(mainIndex, gMain);
    // ② 시트의 가장 큰 등급
    var gTop = -1;
    for (g = 0; g < G; g++) if (elig[g] > 0) { gTop = g; break; }
    if (gTop >= 0 && gTop < gMain) {
      for (i = 0; i < n; i++) if (i !== mainIndex && canAdd(i, gTop)) { add(i, gTop); break; }
    }
    // ③ 균형
    for (r = 1; r <= COMPOSED_MIN_COPIES; r++) {
      var stuck = [];
      for (i = 0; i < n; i++) stuck.push(false);
      for (var guard = 0; guard < n * 4; guard++) {
        var who = -1, placedOne = false;
        for (i = 0; i < n; i++) {
          if (stuck[i] || copies[i] >= r) continue;
          if (who < 0 || copies[i] < copies[who] || (copies[i] === copies[who] && i === mainIndex && who !== mainIndex)) who = i;
        }
        if (who < 0) break;
        // 첫 장은 가장 작은 등급(싸게 전원 확보), 둘째 장부터는 그 사진 범위에서 목표 대비 가장 모자란 등급 —
        // 늘 작은 등급으로 채우면 전신 사진이 전부 범위 하한 크기로 몰린다.
        var pick = -1, pickShort = -1e9, sh;
        if (r > 1) {
          for (g = 0; g < G; g++) {
            if (!canAdd(who, g) || !(avgArt[g] > 0)) continue;
            sh = (target[g] - artByGrade[g]) / avgArt[g];
            if (sh > pickShort) { pickShort = sh; pick = g; }
          }
        }
        if (pick >= 0) {
          add(who, pick);
          placedOne = true;
        } else {
          for (g = G - 1; g >= 0; g--) {
            if (canAdd(who, g)) { add(who, g); placedOne = true; break; }
          }
        }
        if (!placedOne) stuck[who] = true;   // 이 사진은 더 못 넣는다(예산·상한) — 다른 사진은 계속
      }
    }
    // ③-2 사다리 — 쓸 수 있는 등급은 한 장 이상 (큰 등급부터). 없으면 정사각 주문에서 2″ 가 통째로 빠진다.
    for (g = 0; g < G; g++) {
      if (!elig[g] || counts[g] > 0) continue;
      var pv = fewest(g);
      if (pv >= 0) add(pv, g);
    }
    fillPhase = true;
    balPhase = true;
    // ④ 면적 배분
    function fillOnce() {
      var kk, gg, bestG, bestP, bestShort, p, shortBy;
      for (kk = 0; kk < 200 && artSum < artBudget; kk++) {
        bestG = -1;
        bestP = -1;
        bestShort = 0.5;
        for (gg = 0; gg < G; gg++) {
          if (!elig[gg] || !(avgArt[gg] > 0)) continue;
          shortBy = (target[gg] - artByGrade[gg]) / avgArt[gg];      // 몇 장 모자란가
          if (shortBy <= bestShort) continue;
          p = fewest(gg);
          if (p < 0) continue;
          bestShort = shortBy;
          bestG = gg;
          bestP = p;
        }
        if (bestG < 0) break;
        add(bestP, bestG);
      }
    }
    // 균형 올리기 (장수 맞추기) — 가장 적게 나온 사진에게 한 장, 그 사진 범위에서 목표 대비 가장 모자란 등급으로. 메인은 맨 뒤.
    // 못 올리면 false.
    function raiseOnce() {
      var lo = lowOf(null), pass, p, gg, pick, pickShort, sh;
      if (lo < 0) return false;
      for (pass = 0; pass < 2; pass++) {
        for (p = 0; p < n; p++) {
          if (copies[p] !== lo) continue;
          if ((pass === 0) === (p === mainIndex)) continue;
          pick = -1;
          pickShort = -1e9;
          for (gg = 0; gg < G; gg++) {
            if (!canAddLoose(p, gg) || !(avgArt[gg] > 0)) continue;
            sh = (target[gg] - artByGrade[gg]) / avgArt[gg];
            if (sh > pickShort) { pickShort = sh; pick = gg; }
          }
          if (pick >= 0) { add(p, pick); return true; }
        }
      }
      return false;
    }
    fillOnce();
    if (balance) {
      for (k = 0; k < COMPOSED_BALANCE_RAISE_MAX; k++) {
        if (!raiseOnce()) break;
        fillOnce();
      }
    }
    // 자리가 모자라면 ④에서 마지막에 넣은 조각부터 뺀다 (재시도용)
    for (var dq = 0; dq < (dropCount || 0); dq++) {
      var last = -1;
      for (i = 0; i < slots.length; i++) if (slots[i].fill && (last < 0 || slots[i].seq > slots[last].seq)) last = i;
      if (last < 0) break;
      counts[slots[last].grade]--;
      slots.splice(last, 1);
    }
    // 큰 것부터. 같은 등급 안에서는 각 사진의 **첫 장**이 먼저 — 자리가 모자라도 사진이 통째로 빠지지 않게.
    // 삽입 정렬이라 나머지 순서(넣은 순서)는 그대로다.
    var seen = [], tmp, j;
    for (i = 0; i < n; i++) seen.push(0);
    for (i = 0; i < slots.length; i++) { slots[i].nth = seen[slots[i].photo]; seen[slots[i].photo]++; }
    for (i = 1; i < slots.length; i++) {
      tmp = slots[i];
      j = i - 1;
      while (j >= 0 && (slots[j].grade > tmp.grade || (slots[j].grade === tmp.grade && slots[j].nth > tmp.nth))) {
        slots[j + 1] = slots[j];
        j--;
      }
      slots[j + 1] = tmp;
    }
    for (i = 0; i < slots.length; i++) slots[i].spread = i < spreadCount;
    return { slots: slots, counts: counts };
  }

  // 사각형 충돌 — 이웃과 gap 이상, 시트 안. (칼선 박스 기준, v1 은 윤곽 맞물림 없음)
  function _composedFree(x, y, w, h, placed, W, H, gap) {
    if (x < -EPS || y < -EPS || x + w > W + EPS || y + h > H + EPS) return false;
    for (var i = 0; i < placed.length; i++) {
      var p = placed[i];
      if (x < p.x + p.w + gap - EPS && p.x < x + w + gap - EPS &&
          y < p.y + p.h + gap - EPS && p.y < y + h + gap - EPS) return false;
    }
    return true;
  }

  // 후보 좌표 — 시트 양끝 + 이미 놓인 것들의 바깥 모서리(gap 만큼 띄운 자리). isX=false 면 세로축.
  // step > 0 이면 성긴 격자도 넣는다 — 큰 조각은 이웃이 아직 없어 "붙는 자리"만으로는 분산이 안 된다.
  // 채움 조각에는 격자를 주지 않는다: 후보가 4배가 되고 배치 품질은 오히려 나빠졌다 (시뮬 실측).
  function _composedAxis(extent, limit, placed, gap, isX, step) {
    var vals = [0, limit - extent];
    var seen = {}, out = [], i, v, key;
    for (i = 0; i < placed.length; i++) {
      if (isX) { vals.push(placed[i].x + placed[i].w + gap); vals.push(placed[i].x - gap - extent); }
      else { vals.push(placed[i].y + placed[i].h + gap); vals.push(placed[i].y - gap - extent); }
    }
    if (step > 0) { for (v = 0; v <= limit - extent + EPS; v += step) vals.push(v); }
    for (i = 0; i < vals.length; i++) {
      v = vals[i];
      if (v < -EPS || v + extent > limit + EPS) continue;
      key = "k" + Math.round(v * 100);
      if (seen[key]) continue;
      seen[key] = true;
      out.push(v);
    }
    return out;
  }

  // 둘레 중 이웃·시트 가장자리에 gap 거리로 닿는 비율 (0~1). 클수록 빈틈에 꼭 맞게 들어간 자리다.
  // 시트 아래 가장자리는 절반만 센다 — 아래 한 줄로 쭉 늘어서는 배치를 막는다.
  // 맞물림(윤곽 간격)으로 박스가 gap 보다 가깝거나 겹친 이웃도 닿은 것으로 센다 — 박스 배치에선 그런 자리가 없어 값이 같다.
  function _composedContact(x, y, w, h, placed, W, H, gap) {
    var tol = 0.35, len = 0, i, p, ov, g;
    if (x < tol) len += h;
    if (W - (x + w) < tol) len += h;
    if (y < tol) len += w;
    if (H - (y + h) < tol) len += 0.5 * w;
    for (i = 0; i < placed.length; i++) {
      p = placed[i];
      ov = Math.min(y + h, p.y + p.h) - Math.max(y, p.y);
      if (ov > 0) {
        g = Math.max(p.x - (x + w), x - (p.x + p.w));
        if (g <= gap + tol) len += ov;
      }
      ov = Math.min(x + w, p.x + p.w) - Math.max(x, p.x);
      if (ov > 0) {
        g = Math.max(p.y - (y + h), y - (p.y + p.h));
        if (g <= gap + tol) len += ov;
      }
    }
    return len / (2 * (w + h));
  }

  // 가까운 이웃과 윗변·아랫변·왼변이 일직선인 횟수 — 격자처럼 보이는 배치에 벌점을 준다.
  function _composedAlignHits(x, y, w, h, placed) {
    var n = 0, i, p, dx, dy;
    for (i = 0; i < placed.length; i++) {
      p = placed[i];
      dx = Math.max(0, p.x - (x + w), x - (p.x + p.w));
      dy = Math.max(0, p.y - (y + h), y - (p.y + p.h));
      if (dx * dx + dy * dy > 625) continue;
      if (dx > 0 && Math.abs(p.y - y) < 0.8) n++;
      if (dx > 0 && Math.abs(p.y + p.h - (y + h)) < 0.8) n++;
      if (dy > 0 && Math.abs(p.x - x) < 0.8) n++;
    }
    return n;
  }

  function _composedEdgeDist(x, y, w, h, p) {
    var dx = Math.max(0, p.x - (x + w), x - (p.x + p.w));
    var dy = Math.max(0, p.y - (y + h), y - (p.y + p.h));
    return Math.sqrt(dx * dx + dy * dy);
  }

  // ctx = { W, H, gap, photos[], placed[], copies[], area[], fallback[], moved[], missing[], ops }
  function _composedPut(ctx, item) {
    ctx.placed.push(item);
    if (item.kind === "photo") {
      ctx.copies[item.photo] = ctx.copies[item.photo] + 1;
      ctx.area[item.photo] = ctx.area[item.photo] + item.w * item.h;
      // 맞물림 — 윤곽이 있는 사진은 띠 껍질을 단다 (칼선 박스 왼쪽 위 = 셀 + rim)
      if (ctx.nestOn && ctx.photos[item.photo].outline) {
        item.nest = _composedNestShape(ctx, item.photo, item.grade);
        item.ax = item.x + ctx.rim;
        item.ay = item.y + ctx.rim;
      }
    }
  }

  // ── 자동 배치 맞물림 (2026-12-04) — 띠 껍질 ────────────────────────
  // 윤곽([[u, v], …] 칼선 박스 0~1) → 띠 껍질 { n, off, lo[], hi[] }. axis 0 = 가로 띠(띠마다 왼쪽·오른쪽 끝), 1 = 세로 띠(위·아래 끝).
  // 띠 t = 칼선 박스 기준 [(off + t)·b, (off + t + 1)·b] (mm), lo·hi = 그 띠 안 윤곽의 양 끝. 빈 띠는 lo > hi.
  // 선분을 띠 경계에서 잘라 넣는다 — 띠 안 윤곽을 늘 다 덮는다 (경계선 위 점은 양쪽 띠에 다 들어간다).
  function _composedBands(outline, w, h, b, axis) {
    var len = axis ? w : h, n = Math.max(1, Math.ceil(len / b - 1e-9)), lo = [], hi = [], m = outline.length;
    var i, k, a0, a1, c0, c1, i0, i1, y0, y1, ca, cb, tmp;
    for (i = 0; i < n; i++) { lo.push(Infinity); hi.push(-Infinity); }
    for (k = 0; k < m; k++) {
      if (axis) {
        a0 = outline[k][0] * w; c0 = outline[k][1] * h;
        a1 = outline[(k + 1) % m][0] * w; c1 = outline[(k + 1) % m][1] * h;
      } else {
        a0 = outline[k][1] * h; c0 = outline[k][0] * w;
        a1 = outline[(k + 1) % m][1] * h; c1 = outline[(k + 1) % m][0] * w;
      }
      if (a0 > a1) { tmp = a0; a0 = a1; a1 = tmp; tmp = c0; c0 = c1; c1 = tmp; }
      i0 = Math.floor(a0 / b);
      i1 = Math.floor(a1 / b);
      if (i0 < 0) i0 = 0;
      if (i1 > n - 1) i1 = n - 1;
      for (i = i0; i <= i1; i++) {
        y0 = Math.max(a0, i * b);
        y1 = Math.min(a1, (i + 1) * b);
        if (a1 > a0) {
          ca = c0 + (c1 - c0) * (y0 - a0) / (a1 - a0);
          cb = c0 + (c1 - c0) * (y1 - a0) / (a1 - a0);
        } else { ca = c0; cb = c1; }
        if (ca < lo[i]) lo[i] = ca;
        if (cb < lo[i]) lo[i] = cb;
        if (ca > hi[i]) hi[i] = ca;
        if (cb > hi[i]) hi[i] = cb;
      }
    }
    return { n: n, off: 0, lo: lo, hi: hi };
  }

  // 띠 껍질에 칼선 박스 안 사각형(리본 흰 판)을 합친다. r = { x, y, w, h } (칼선 박스 기준 mm).
  function _composedBandsAddRect(S, r, b, axis) {
    var a0 = axis ? r.x : r.y, a1 = axis ? r.x + r.w : r.y + r.h, c0 = axis ? r.y : r.x, c1 = axis ? r.y + r.h : r.x + r.w, t;
    for (t = 0; t < S.n; t++) {
      if ((S.off + t + 1) * b < a0 || (S.off + t) * b > a1) continue;
      if (c0 < S.lo[t]) S.lo[t] = c0;
      if (c1 > S.hi[t]) S.hi[t] = c1;
    }
  }

  // 띠 껍질을 d (mm) 만큼 부풀린다 — 띠 t 의 끝 = 세로 거리 dy < d 인 띠 j 의 끝 ± √(d² − dy²). dy = 두 띠 사이 가장 가까운 거리
  // (붙은 띠는 0). 띠가 위아래로 ceil(d / b) 개씩 늘어난다.
  function _composedBandsGrow(S, d, b) {
    var k = d > 0 ? Math.ceil(d / b - 1e-9) : 0, n = S.n + 2 * k, lo = [], hi = [], t, j, src, gapN, dy, r, L, H, j0, j1;
    for (t = 0; t < n; t++) {
      L = Infinity;
      H = -Infinity;
      src = t - k;
      j0 = Math.max(0, src - k);
      j1 = Math.min(S.n - 1, src + k);
      for (j = j0; j <= j1; j++) {
        if (S.lo[j] > S.hi[j]) continue;
        gapN = src > j ? src - j : j - src;
        dy = gapN <= 1 ? 0 : (gapN - 1) * b;
        if (dy >= d && gapN > 0) continue;
        r = d > 0 ? Math.sqrt(d * d - dy * dy) : 0;
        if (S.lo[j] - r < L) L = S.lo[j] - r;
        if (S.hi[j] + r > H) H = S.hi[j] + r;
      }
      lo.push(L);
      hi.push(H);
    }
    return { n: n, off: S.off - k, lo: lo, hi: hi };
  }

  // 띠 껍질 A (왼쪽 위 (ax, ay)) 와 B ((bx, by)) 가 겹치는가 — 둘 중 하나는 이미 간격만큼 부풀린 것. 같은 방향 띠끼리.
  // (ax, ay) 는 띠 방향 기준: 가로 띠면 (x, y), 세로 띠면 (y, x) 를 넘긴다.
  // B 띠 i 는 A 띠 번호로 u + i ~ u + i + 1 (열린 구간) — 겹치는 A 띠는 하나나 둘. 경계선 위 점은 양쪽 띠에 다 들어 있어 열린 구간으로 충분하다.
  function _composedBandsHit(A, ax, ay, B, bx, by, b) {
    var u = (by - ay) / b + B.off - A.off, i0 = Math.max(0, Math.floor(-1 - u)), i1 = Math.min(B.n - 1, Math.ceil(A.n - u));
    var i, t, t0, t1, bl, bh;
    for (i = i0; i <= i1; i++) {
      bl = B.lo[i];
      bh = B.hi[i];
      if (bl > bh) continue;
      t0 = Math.floor(u + i + 1e-9);
      t1 = Math.ceil(u + i + 1 - 1e-9) - 1;
      if (t0 < 0) t0 = 0;
      if (t1 > A.n - 1) t1 = A.n - 1;
      for (t = t0; t <= t1; t++) {
        if (A.lo[t] > A.hi[t]) continue;
        if (bx + bl < ax + A.hi[t] - 1e-6 && ax + A.lo[t] < bx + bh - 1e-6) return true;
      }
    }
    return false;
  }

  // 띠 껍질 A 와 사각형 (rx, ry, rw, rh) 이 겹치는가 (가로 띠 기준 좌표).
  function _composedBandsHitRect(A, ax, ay, rx, ry, rw, rh, b) {
    var t0 = Math.floor((ry - ay) / b - A.off + 1e-9), t1 = Math.ceil((ry + rh - ay) / b - A.off - 1e-9) - 1, t;
    if (t0 < 0) t0 = 0;
    if (t1 > A.n - 1) t1 = A.n - 1;
    for (t = t0; t <= t1; t++) {
      if (A.lo[t] > A.hi[t]) continue;
      if (rx < ax + A.hi[t] - 1e-6 && ax + A.lo[t] < rx + rw - 1e-6) return true;
    }
    return false;
  }

  // B 를 A 옆으로 붙일 때의 자리 (띠 방향 좌표) — dir > 0 = A 의 뒤쪽(오른쪽·아래)에 닿는 가장 작은 bx, dir < 0 = 앞쪽에 닿는 가장 큰 bx.
  // A 와 띠가 겹치지 않으면 null (이 이웃과는 닿지 않는다).
  function _composedBandsPush(A, ax, ay, B, by, b, dir) {
    var u = (by - ay) / b + B.off - A.off, i0 = Math.max(0, Math.floor(-1 - u)), i1 = Math.min(B.n - 1, Math.ceil(A.n - u));
    var best = null, i, t, t0, t1, v;
    for (i = i0; i <= i1; i++) {
      if (B.lo[i] > B.hi[i]) continue;
      t0 = Math.floor(u + i + 1e-9);
      t1 = Math.ceil(u + i + 1 - 1e-9) - 1;
      if (t0 < 0) t0 = 0;
      if (t1 > A.n - 1) t1 = A.n - 1;
      for (t = t0; t <= t1; t++) {
        if (A.lo[t] > A.hi[t]) continue;
        if (dir > 0) {
          v = ax + A.hi[t] - B.lo[i];
          if (best === null || v > best) best = v;
        } else {
          v = ax + A.lo[t] - B.hi[i];
          if (best === null || v < best) best = v;
        }
      }
    }
    return best;
  }

  // 사각형 하나를 띠 껍질로 (가로 띠면 axis 0) — 이름·데코·윤곽 없는 사진. 위치는 사각형 왼쪽 위.
  function _composedRectBands(w, h, b, axis) {
    var len = axis ? w : h, n = Math.max(1, Math.ceil(len / b - 1e-9)), lo = [], hi = [], i;
    for (i = 0; i < n; i++) { lo.push(0); hi.push(axis ? h : w); }
    return { n: n, off: 0, lo: lo, hi: hi, last: len };
  }

  // 사진 p 의 등급 g 띠 껍질 (캐시) — rows/cols = 윤곽(+ 어림 여유 pad), pp = 사진끼리 부풀림(간격 + 양쪽 흰 테두리 + 보드 여유),
  // pb = 사진 ↔ 사각형 부풀림(간격 + 이 사진의 흰 테두리 + 보드 여유).
  function _composedNestShape(ctx, p, g) {
    var key = "p" + p + "g" + g, ph, cell, b = COMPOSED_NEST_BAND_MM, rows, cols, pad, rb, needPP, needPB;
    if (ctx.nestCache[key]) return ctx.nestCache[key];
    ph = ctx.photos[p];
    cell = _composedCell(ph.aspect, COMPOSED_GRADES_IN[g], ctx.rim);
    rows = _composedBands(ph.outline, cell.artW, cell.artH, b, 0);
    cols = _composedBands(ph.outline, cell.artW, cell.artH, b, 1);
    rb = ctx.ribbon ? _composedRibbonBox(ctx.ribbon, cell.artW, cell.artH, COMPOSED_GRADES_IN[g], COMPOSED_RIBBON_EDGE_MM) : null;
    if (rb) {
      _composedBandsAddRect(rows, rb.plate, b, 0);
      _composedBandsAddRect(cols, rb.plate, b, 1);
    }
    pad = ph.nestPad > 0 ? ph.nestPad * Math.max(cell.artW, cell.artH) : 0;
    if (pad > 0) { rows = _composedBandsGrow(rows, pad, b); cols = _composedBandsGrow(cols, pad, b); }
    needPP = ctx.gap + 2 * ctx.rim + COMPOSED_OUTLINE_SAFETY_MM + pad;     // 상대 사진의 pad 는 그 사진 껍질에 이미 들어 있다
    needPB = ctx.gap + ctx.rim + COMPOSED_OUTLINE_SAFETY_MM;
    ctx.nestCache[key] = { rows: rows, cols: cols, artW: cell.artW, artH: cell.artH,
                           rowsPP: _composedBandsGrow(rows, needPP - pad, b), colsPP: _composedBandsGrow(cols, needPP - pad, b),
                           rowsPB: _composedBandsGrow(rows, needPB, b), colsPB: _composedBandsGrow(cols, needPB, b) };
    return ctx.nestCache[key];
  }

  // 놓인 조각 p 가 윤곽 사진 Q (칼선 박스 왼쪽 위 (ax, ay)) 와 너무 가까운가.
  function _composedNestHit(ctx, p, Q, ax, ay) {
    var b = COMPOSED_NEST_BAND_MM;
    if (p.nest) return _composedBandsHit(p.nest.rowsPP, p.ax, p.ay, Q.rows, ax, ay, b);
    return _composedBandsHitRect(Q.rowsPB, ax, ay, p.x, p.y, p.w, p.h, b);
  }

  // 윤곽 사진 Q 를 셀 (x, y) 에 둘 수 있는가 — 셀은 시트 안, 놓인 조각과는 박스 간격이 남거나 윤곽 간격이 남아야.
  function _composedNestFree(ctx, x, y, w, h, Q) {
    if (x < -EPS || y < -EPS || x + w > ctx.W + EPS || y + h > ctx.H + EPS) return false;
    var ax = x + ctx.rim, ay = y + ctx.rim, gap = ctx.gap, i, p;
    for (i = 0; i < ctx.placed.length; i++) {
      p = ctx.placed[i];
      if (!(x < p.x + p.w + gap - EPS && p.x < x + w + gap - EPS && y < p.y + p.h + gap - EPS && p.y < y + h + gap - EPS)) continue;
      if (_composedNestHit(ctx, p, Q, ax, ay)) return false;
    }
    return true;
  }

  // 윤곽 사진의 후보 자리 — 예전 후보(박스가 닿는 자리) + 맞물린 자리: 정해진 y 에서 이웃 윤곽에 가로로 닿는 x,
  // 정해진 x 에서 세로로 닿는 y. 후보마다 visit(x, y) (셀 왼쪽 위, 시트 밖은 거른다). 맞물린 후보는 겹쳐도 그냥 본다 (거르는 값이 더 비쌌다).
  function _composedNestCandidates(ctx, Q, w, h, xs, ys, spread, visit) {
    var rim = ctx.rim, b = COMPOSED_NEST_BAND_MM, W = ctx.W, H = ctx.H, i, j, p, v, R, C, x, y;
    for (i = 0; i < xs.length; i++) for (j = 0; j < ys.length; j++) visit(xs[i], ys[j]);
    // 큰 조각(분산)은 서로 멀리 가는 자리라 맞물린 후보가 쓸모없다 — 예전 후보만 (판정은 윤곽으로)
    if (spread) return;
    for (i = 0; i < ctx.placed.length; i++) {
      p = ctx.placed[i];
      if (p.nest) { R = p.nest.rowsPP; C = p.nest.colsPP; }
      else {
        R = null;
        C = null;
        if (!p.rectRows) { p.rectRows = _composedRectBands(p.w, p.h, b, 0); p.rectCols = _composedRectBands(p.w, p.h, b, 1); }
      }
      for (j = 0; j < ys.length; j++) {
        y = ys[j];
        if (y + h <= p.y - ctx.gap || y >= p.y + p.h + ctx.gap) continue;
        if (R) {
          v = _composedBandsPush(R, p.ax, p.ay, Q.rows, y + rim, b, 1);
          if (v !== null && v - rim + w <= W + EPS) visit(v - rim, y);
          v = _composedBandsPush(R, p.ax, p.ay, Q.rows, y + rim, b, -1);
          if (v !== null && v - rim >= -EPS) visit(v - rim, y);
        } else {
          v = _composedBandsPush(Q.rowsPB, 0, 0, p.rectRows, p.y - (y + rim), b, -1);
          if (v !== null && p.x - v - rim + w <= W + EPS) visit(p.x - v - rim, y);
          v = _composedBandsPush(Q.rowsPB, 0, 0, p.rectRows, p.y - (y + rim), b, 1);
          if (v !== null && p.x - v - rim >= -EPS) visit(p.x - v - rim, y);
        }
      }
      for (j = 0; j < xs.length; j++) {
        x = xs[j];
        if (x + w <= p.x - ctx.gap || x >= p.x + p.w + ctx.gap) continue;
        if (C) {
          v = _composedBandsPush(C, p.ay, p.ax, Q.cols, x + rim, b, 1);
          if (v !== null && v - rim + h <= H + EPS) visit(x, v - rim);
          v = _composedBandsPush(C, p.ay, p.ax, Q.cols, x + rim, b, -1);
          if (v !== null && v - rim >= -EPS) visit(x, v - rim);
        } else {
          v = _composedBandsPush(Q.colsPB, 0, 0, p.rectCols, p.x - (x + rim), b, -1);
          if (v !== null && p.y - v - rim + h <= H + EPS) visit(x, p.y - v - rim);
          v = _composedBandsPush(Q.colsPB, 0, 0, p.rectCols, p.x - (x + rim), b, 1);
          if (v !== null && p.y - v - rim >= -EPS) visit(x, p.y - v - rim);
        }
      }
    }
  }

  // 엔진 사진에 맞물림 정보를 싣는다 — pair.outline (칼선 윤곽, 없거나 이상하면 박스 그대로) · pair.outlinePad (윤곽을 칼선 캐시가
  // 아니라 실루엣으로 어림했을 때 더 둘 여유, 사진 긴 변 대비 — COMPOSED_EST_PAD_REL). 좌우 바꿈 판은 배치를 뒤집은 공간에서 잡으므로 윤곽도 뒤집어 쓴다
  // (박스를 다시 뒤집으면 실제 윤곽이 그 자리에 맞는다). areaK = 장수 계획에서 칼선 박스 넓이를 줄여 세는 비율.
  function _composedNestPhoto(ph, pair, flip) {
    var ol = pair ? pair.outline : null, out = [], i, area = 0, ratio, aw, ah, per = 0, du, dv;
    if (!ol || !(ol.length >= 3)) return;
    for (i = 0; i < ol.length; i++) {
      if (!ol[i] || !isFinite(ol[i][0]) || !isFinite(ol[i][1])) return;
      out.push(flip ? [1 - ol[i][0], ol[i][1]] : [ol[i][0], ol[i][1]]);
    }
    for (i = 0; i < out.length; i++) area += out[i][0] * out[(i + 1) % out.length][1] - out[(i + 1) % out.length][0] * out[i][1];
    ratio = Math.abs(area) / 2;
    if (!(ratio > 0.05) || ratio > 1.01) return;
    ph.outline = out;
    ph.nestPad = (pair.outlinePad > 0 && pair.outlinePad < 0.2) ? pair.outlinePad : 0;
    ph.areaK = 1 - COMPOSED_NEST_AREA_KEEP * (1 - Math.min(1, ratio));
    // 여유(pad)를 두르면 차지하는 넓이가 는다 (둘레 × pad + π pad²) — 맞물림 이득(KEEP 만큼만 센다)과 달리 통째로 더한다.
    // 실측 12-04 (Hayoung 16장 → 36판, 어림 윤곽): 안 세면 다시 짜기(runs) 40 · 794장, 반만 세면 36 · 800장, 통째로 세면 36 · 806장.
    if (ph.nestPad > 0) {
      aw = ph.aspect >= 1 ? 1 : ph.aspect;
      ah = ph.aspect >= 1 ? 1 / ph.aspect : 1;
      for (i = 0; i < out.length; i++) {
        du = (out[(i + 1) % out.length][0] - out[i][0]) * aw;
        dv = (out[(i + 1) % out.length][1] - out[i][1]) * ah;
        per += Math.sqrt(du * du + dv * dv);
      }
      ph.areaK = Math.min(1, ph.areaK + (per * ph.nestPad + Math.PI * ph.nestPad * ph.nestPad) / (aw * ah));
    }
  }

  // ── 배치 선택 (스타일 · 이름 위치 · 좌우 바꿈 · 섞기) — 주문 보드 미리보기와 공용 ─────────
  function _composedStyleIndex(key) {
    for (var i = 0; i < COMPOSED_STYLES.length; i++) if (COMPOSED_STYLES[i].key === key) return i;
    return -1;
  }

  function _composedFlipNamePos(pos) {
    if (pos === "left") return "right";
    if (pos === "right") return "left";
    return pos;
  }

  // 배치 선택 → { style, namePos, mirror, seed }. 비어 있으면 기본 (가운데 · 이름 왼쪽 = 예전 배치).
  // namePos 는 **계산할 때** 이름 자리 — mirror 면 결과에서는 반대편에 보인다 (_composedVisibleNamePos).
  // 값이 하나라도 이상하면 null — 호출부가 막는다 (추측해서 기본으로 바꾸지 않는다).
  function _composedLayoutSpec(raw) {
    var style = COMPOSED_STYLES[0].key, namePos = "", mirror = false, seed = 0, i, ok;
    if (raw !== undefined && raw !== null) {
      if (typeof raw !== "object") return null;
      if (raw.style !== undefined && raw.style !== null && raw.style !== "") {
        if (_composedStyleIndex(String(raw.style)) < 0) return null;
        style = String(raw.style);
      }
      if (raw.namePos !== undefined && raw.namePos !== null && raw.namePos !== "") {
        ok = false;
        for (i = 0; i < COMPOSED_NAME_POSITIONS.length; i++) if (COMPOSED_NAME_POSITIONS[i] === String(raw.namePos)) ok = true;
        if (!ok) return null;
        namePos = String(raw.namePos);
      }
      if (raw.mirror !== undefined && raw.mirror !== null) {
        if (raw.mirror !== true && raw.mirror !== false) return null;
        mirror = raw.mirror;
      }
      if (raw.seed !== undefined && raw.seed !== null) {
        if (typeof raw.seed !== "number") return null;
        seed = raw.seed;
        if (isNaN(seed) || seed < 0 || seed > COMPOSED_SHUFFLE_MAX || Math.floor(seed) !== seed) return null;
      }
    }
    if (!namePos) namePos = COMPOSED_STYLES[_composedStyleIndex(style)].namePos;
    return { style: style, namePos: namePos, mirror: mirror, seed: seed };
  }

  // 이름 위치 고르기 — "auto"(또는 모르는 값)면 스타일이 정한 자리.
  function _composedResolveNamePos(style, choice) {
    for (var i = 0; i < COMPOSED_NAME_POSITIONS.length; i++) if (COMPOSED_NAME_POSITIONS[i] === choice) return choice;
    var si = _composedStyleIndex(style);
    return COMPOSED_STYLES[si < 0 ? 0 : si].namePos;
  }

  // 결과에서 이름이 보이는 쪽.
  function _composedVisibleNamePos(spec) {
    return spec.mirror ? _composedFlipNamePos(spec.namePos) : spec.namePos;
  }

  // 보이는 이름 자리를 지키며 좌우를 바꾼 판 = 반대편에 이름을 두고 계산한 뒤 뒤집는다 (그냥 뒤집은 것과 다른 판이 나온다).
  function _composedMirrorSpec(style, visiblePos, seed) {
    return { style: style, namePos: _composedFlipNamePos(visiblePos), mirror: true, seed: seed ? seed : 0 };
  }

  // "양옆 · 이름 가운데 · 좌우 바꿈 · 섞기 3" (완료 창 표시용)
  function _composedLayoutLabel(spec) {
    var si = _composedStyleIndex(spec.style);
    var s = (si < 0 ? spec.style : COMPOSED_STYLES[si].label) + " · 이름 " + COMPOSED_NAME_POS_LABELS[_composedVisibleNamePos(spec)];
    if (spec.mirror) s += " · 좌우 바꿈";
    if (spec.seed) s += " · 섞기 " + spec.seed;
    return s;
  }

  // 스타일 끌림 — 큰 조각 자리 점수에 더한다 (작을수록 좋다). u, v = 조각 중심의 시트 안 상대 위치 (0~1).
  function _composedStylePull(style, pull, u, v) {
    if (!pull) return 0;
    if (style === "sides") return pull * (1 - Math.abs(2 * u - 1));
    if (style === "bottom") return pull * (1 - v);
    if (style === "frame") return pull * 2 * Math.min(Math.min(u, 1 - u), Math.min(v, 1 - v));
    return 0;
  }

  // 섞기 — 자리 점수에 더하는 흔들림 [0, amp). 정수 연산만 써서 Illustrator·브라우저·node 가 같은 값을 낸다.
  function _composedShuffle(seed, x, y, photo, grade, amp) {
    if (!seed || !amp) return 0;
    var h = (Math.round(x * 4) * 131 + Math.round(y * 4) * 31 + photo * 17 + grade * 5) % 65521;
    h = (h * (seed * 2 + 1) + seed * 7919) % 65537;
    h = (h * 75 + 74) % 65537;
    h = (h * 75 + 74) % 65537;
    return amp * h / 65537;
  }

  // 박스 좌우 뒤집기 (pt, 제자리). 간격·시트 안 조건은 그대로 지켜진다.
  function _composedMirrorBoxes(list, binW) {
    for (var i = 0; i < list.length; i++) list[i].x = binW - list[i].x - list[i].w;
  }

  // 배치 지문 — 미리보기와 Illustrator 결과가 같은 자리인지 본다. 박스를 0.1mm 로 반올림한 목록의 해시 (16진).
  function _composedLayoutSig(res) {
    var parts = [], i, a, s, h = 5381;
    for (i = 0; i < res.placed.length; i++) {
      a = res.placed[i];
      parts.push("p" + a.photo + ":" + a.inch + "@" + _composedSigBox(a));
    }
    for (i = 0; i < res.decos.length; i++) parts.push("d@" + _composedSigBox(res.decos[i]));
    if (res.nameBox) parts.push("n@" + _composedSigBox(res.nameBox));
    if (res.name2Box) parts.push("m@" + _composedSigBox(res.name2Box));   // 두 번째 이름 (없는 판은 지문이 예전과 같다)
    s = parts.join(";");
    for (i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) % 4294967291;
    return h.toString(16);
  }

  // 0.1mm 칸. 좌표는 대개 0.05mm 의 배수(인치·테두리·간격의 합)라 보통 반올림 경계(.x5)에 딱 걸린다 —
  // 경계를 0.025mm 옮겨 두 계산기의 아주 작은 오차로 지문이 뒤집히지 않게 한다.
  function _composedSigBox(b) {
    return _composedSigMm(b.x) + "," + _composedSigMm(b.y) + "," + _composedSigMm(b.w) + "," + _composedSigMm(b.h);
  }

  function _composedSigMm(pt) {
    return Math.round(pt / MM_TO_PT * 10 + 0.25);
  }

  // 주문 보드 "변형" 줄 — 한 스타일의 기본 · 좌우 바꿈 · 섞기. 이름은 모두 visiblePos 에 보인다.
  // 섞기는 번호 1~COMPOSED_VARIANT_TRIES 를 돌려, 기본보다 스티커가 COMPOSED_VARIANT_DROP 장 넘게 줄었거나 이미 나온
  // 배치와 같은 판은 버리고 COMPOSED_VARIANT_KEEP 개까지. 반환 [{ kind: "base"|"mirror"|"shuffle", layout, res }] (실패한 판은 뺀다).
  // sheetIndex = 몇 번째 시트인지 (0부터 — 데코 시작 자리가 달라진다).
  function _composedVariants(pairsArg, mainIndex, binW, binH, gap, heroSpec, rimPt, style, visiblePos, sheetIndex) {
    var out = [], seen = {}, specs = [], i, k, sp, res, baseCount = -1, shuffles = 0;
    specs.push({ kind: "base", layout: { style: style, namePos: visiblePos, mirror: false, seed: 0 } });
    specs.push({ kind: "mirror", layout: _composedMirrorSpec(style, visiblePos, 0) });
    for (i = 1; i <= COMPOSED_VARIANT_TRIES; i++) {
      specs.push({ kind: "shuffle", layout: { style: style, namePos: visiblePos, mirror: false, seed: i } });
    }
    for (k = 0; k < specs.length; k++) {
      sp = specs[k];
      if (sp.kind === "shuffle" && shuffles >= COMPOSED_VARIANT_KEEP) break;
      try {
        res = _packComposed(pairsArg, mainIndex, binW, binH, gap, _composedPackExtras(heroSpec, rimPt, sp.layout, sheetIndex));
      } catch (eVar) {
        continue;
      }
      if (sp.kind === "base") baseCount = res.placed.length;
      if (sp.kind === "shuffle" && baseCount >= 0 && res.placed.length < baseCount - COMPOSED_VARIANT_DROP) continue;
      if (seen["$" + res.sig]) continue;
      seen["$" + res.sig] = true;
      if (sp.kind === "shuffle") shuffles++;
      out.push({ kind: sp.kind, layout: res.layout, res: res });
    }
    return out;
  }

  // 후보 자리 점수 (작을수록 좋다).
  //  · 큰 조각(spread) = 이미 놓인 큰 조각·이름·시트 모서리에서 **가장 먼** 자리. 모서리를 반발점으로
  //    넣지 않으면 "가장 먼 자리"가 늘 구석이라 큰 조각이 네 귀퉁이로 몰린다 (시뮬 실측).
  //  · 채움 조각 = 빈틈에 꼭 맞는(둘레가 많이 닿는) 자리. 같은 사진이 가깝거나 같은 등급이
  //    붙거나 격자처럼 줄이 맞으면 벌점.
  //  · 스타일 — 모으기는 "멀리" 대신 가운데(이름 아래 남은 높이의 중심)에 가깝게 · 이미 놓인 조각에 붙게.
  //    양옆·가장자리·아래쪽은 끌림(_composedStylePull)을 더한다. 섞기는 모든 조각에 작은 흔들림을 더한다.
  function _composedScoreSpot(ctx, slot, x, y, w, h) {
    var sc, i, p, d, mind;
    if (slot.spread && ctx.style === "cluster") {
      return _composedDist(x + w / 2, y + h / 2, ctx.W / 2, (ctx.nameBottom + ctx.H) / 2) -
        COMPOSED_CLUSTER_CONTACT * _composedContact(x, y, w, h, ctx.placed, ctx.W, ctx.H, ctx.gap) +
        _composedShuffle(ctx.seed, x, y, slot.photo, slot.grade, COMPOSED_SHUFFLE_SPREAD);
    }
    if (slot.spread) {
      mind = -1;
      for (i = 0; i < ctx.repel.length; i++) {
        d = _composedDist(x + w / 2, y + h / 2, ctx.repel[i].x + ctx.repel[i].w / 2, ctx.repel[i].y + ctx.repel[i].h / 2);
        if (mind < 0 || d < mind) mind = d;
      }
      if (mind < 0) mind = 0;
      return -mind - COMPOSED_WEIGHTS.spreadContact * _composedContact(x, y, w, h, ctx.placed, ctx.W, ctx.H, ctx.gap) +
        _composedStylePull(ctx.style, ctx.pull, (x + w / 2) / ctx.W, (y + h / 2) / ctx.H) +
        _composedShuffle(ctx.seed, x, y, slot.photo, slot.grade, COMPOSED_SHUFFLE_SPREAD);
    }
    sc = -COMPOSED_WEIGHTS.contact * _composedContact(x, y, w, h, ctx.placed, ctx.W, ctx.H, ctx.gap);
    sc += COMPOSED_WEIGHTS.align * _composedAlignHits(x, y, w, h, ctx.placed);
    for (i = 0; i < ctx.placed.length; i++) {
      p = ctx.placed[i];
      if (p.kind !== "photo") continue;
      if (p.photo === slot.photo) {
        d = _composedDist(x + w / 2, y + h / 2, p.x + p.w / 2, p.y + p.h / 2);
        if (d < ctx.dupMin) sc += COMPOSED_WEIGHTS.dup * (ctx.dupMin - d);
      }
      if (p.grade === slot.grade && _composedEdgeDist(x, y, w, h, p) < COMPOSED_SAMEGRADE_MM) sc += COMPOSED_WEIGHTS.sameGrade;
    }
    return sc + _composedShuffle(ctx.seed, x, y, slot.photo, slot.grade, COMPOSED_SHUFFLE_FILL);
  }

  // 같은 사진 중 가장 가까운 것의 중심 거리 (없으면 아주 큰 값)
  function _composedNearestSame(ctx, photo, cx, cy) {
    var best = 1e9, i, p, d;
    for (i = 0; i < ctx.placed.length; i++) {
      p = ctx.placed[i];
      if (p.kind !== "photo" || p.photo !== photo) continue;
      d = _composedDist(cx, cy, p.x + p.w / 2, p.y + p.h / 2);
      if (d < best) best = d;
    }
    return best;
  }

  // 후보 중 최선. 없으면 null (그 슬롯은 누락으로 보고한다 — 크기를 줄여 억지로 넣지 않는다).
  function _composedBestSpot(ctx, slot, w, h) {
    var step = slot.spread ? COMPOSED_STEP_MM : 0;
    var xs = _composedAxis(w, ctx.W, ctx.placed, ctx.gap, true, step);
    var ys = _composedAxis(h, ctx.H, ctx.placed, ctx.gap, false, step);
    var best = null, i, j, x, y, sc, Q;
    // 맞물림 — 윤곽 사진은 맞물린 자리까지 후보로 보고 윤곽 간격으로 판정한다.
    if (ctx.nestOn && ctx.photos[slot.photo].outline) {
      Q = _composedNestShape(ctx, slot.photo, slot.grade);
      _composedNestCandidates(ctx, Q, w, h, xs, ys, slot.spread, function (cx, cy) {
        ctx.ops++;
        if (!_composedNestFree(ctx, cx, cy, w, h, Q)) return;
        if (slot.minSame > 0 && _composedNearestSame(ctx, slot.photo, cx + w / 2, cy + h / 2) < slot.minSame) return;
        var v = _composedScoreSpot(ctx, slot, cx, cy, w, h);
        if (!best || v < best.sc - 1e-9) best = { x: cx, y: cy, sc: v };
      });
      return best;
    }
    for (i = 0; i < xs.length; i++) {
      x = xs[i];
      for (j = 0; j < ys.length; j++) {
        y = ys[j];
        ctx.ops++;
        if (!_composedFree(x, y, w, h, ctx.placed, ctx.W, ctx.H, ctx.gap)) continue;
        if (slot.minSame > 0 && _composedNearestSame(ctx, slot.photo, x + w / 2, y + h / 2) < slot.minSame) continue;
        sc = _composedScoreSpot(ctx, slot, x, y, w, h);
        if (!best || sc < best.sc - 1e-9) best = { x: x, y: y, sc: sc };
      }
    }
    return best;
  }

  // 사다리를 다 놓은 뒤 남은 빈틈에 **그 사진이 쓸 수 있는 가장 작은 등급**을 더 넣는다 (0~COMPOSED_EXTRA_MAX).
  // 사진은 지금까지 가장 적게 나온 것부터 — 장수가 한쪽으로 쏠리지 않게. 둘레가 충분히 닿는
  // 자리(= 진짜 빈틈)만 받는다. 크기를 줄여 억지로 끼우지는 않는다.
  function _composedPlaceExtras(ctx) {
    var added = 0, guard, order, i, k, tmp, gi, ph, cell, slot, spot, done;
    for (guard = 0; guard < COMPOSED_EXTRA_MAX + 20; guard++) {
      if (added >= COMPOSED_EXTRA_MAX) break;
      order = [];
      for (i = 0; i < ctx.photos.length; i++) order.push(i);
      for (i = 1; i < order.length; i++) {          // 삽입 정렬 (장수 적은 순 · 동수면 입력 순)
        tmp = order[i];
        k = i - 1;
        while (k >= 0 && ctx.copies[order[k]] > ctx.copies[tmp]) { order[k + 1] = order[k]; k--; }
        order[k + 1] = tmp;
      }
      done = false;
      for (i = 0; i < order.length && !done; i++) {
        // 좁은 사진만 빈틈에 계속 들어가 한 사진이 10번 나오는 일을 막는다 (시뮬 실측 [2,10,2,4,2,4]).
        // 장수 맞추기에서는 가장 적게 나온 사진만 받는다 — 좁은 사진이 빈틈마다 들어가 한 장씩 더 벌어졌다 (시뮬 [5·3·3·3·3]).
        if (ctx.copies[order[i]] > ctx.copies[order[0]] + (ctx.balance ? 0 : 1)) break;
        ph = ctx.photos[order[i]];
        // 주문 보드에서 정한 장수 상한 — 빈틈 채움도 넘지 않는다 (계획만 막으면 여기서 다시 늘어난다).
        if (ph.maxCopies > 0 && ctx.copies[order[i]] >= ph.maxCopies) continue;
        for (gi = COMPOSED_GRADES_IN.length - 1; gi >= 0; gi--) { if (ph.window[gi]) break; }
        if (gi < 0) continue;
        cell = _composedCell(ph.aspect, COMPOSED_GRADES_IN[gi], ctx.rim);
        slot = { grade: gi, inch: COMPOSED_GRADES_IN[gi], photo: ph.index, spread: false, minSame: COMPOSED_EXTRA_SAME_MIN_MM * ctx.sameScale };
        spot = _composedBestSpot(ctx, slot, cell.w, cell.h);
        if (!spot) continue;
        if (_composedContact(spot.x, spot.y, cell.w, cell.h, ctx.placed, ctx.W, ctx.H, ctx.gap) < COMPOSED_EXTRA_MIN_CONTACT) continue;
        _composedPut(ctx, { kind: "photo", photo: ph.index, grade: gi, inch: COMPOSED_GRADES_IN[gi],
                            x: spot.x, y: spot.y, w: cell.w, h: cell.h,
                            artW: cell.artW, artH: cell.artH, extra: true });
        added++;
        done = true;
      }
      if (!done) break;
    }
    return added;
  }

  // 말풍선 자리 (2026-09-17) — 사다리 사진 뒤 · 빈틈 추가 사진 앞에 부른다. 말풍선마다 COMPOSED_BUBBLE_SIZES_MM 의
  // 큰 크기부터 들어갈 자리를 찾고, 없으면 다음 크기 (다 안 되면 거기서 멈춘다). 박스 = 그림(긴 변 = 크기, 비율 = 그 말풍선)
  // + 2 × pad. 자리 = 스티커 가장자리 COMPOSED_DECO_NEAR_MM 안(빈틈)이면서 다른 말풍선과 COMPOSED_BUBBLE_SPACING_MM 이상
  // 떨어진 곳 중 이웃에 꼭 맞는 곳 (아래쪽을 조금 더 — 데코와 같은 점수). 후보 = 이웃에 붙는 자리 + 데코 격자.
  // bubble = { want, motifs: [모양], aspects: [폭 ÷ 높이], pad (mm) }. 반환 = 놓은 개수.
  function _composedPlaceBubbles(ctx, bubble) {
    var n = 0, best, si, L, asp, w, h, xs, ys, xi, yi, x, y, cx, cy, near, bd, i, p, gain;
    while (n < bubble.want && n < bubble.motifs.length) {
      best = null;
      asp = bubble.aspects[n];
      for (si = 0; si < COMPOSED_BUBBLE_SIZES_MM.length && !best; si++) {
        L = COMPOSED_BUBBLE_SIZES_MM[si];
        w = (asp >= 1 ? L : L * asp) + 2 * bubble.pad;
        h = (asp >= 1 ? L / asp : L) + 2 * bubble.pad;
        xs = _composedAxis(w, ctx.W, ctx.placed, ctx.gap, true, COMPOSED_DECO_GRID_MM);
        ys = _composedAxis(h, ctx.H, ctx.placed, ctx.gap, false, COMPOSED_DECO_GRID_MM);
        for (xi = 0; xi < xs.length; xi++) {
          for (yi = 0; yi < ys.length; yi++) {
            x = xs[xi];
            y = ys[yi];
            ctx.ops++;
            if (!_composedFree(x, y, w, h, ctx.placed, ctx.W, ctx.H, ctx.gap)) continue;
            cx = x + w / 2;
            cy = y + h / 2;
            near = 99;
            bd = 80;
            for (i = 0; i < ctx.placed.length; i++) {
              p = ctx.placed[i];
              if (p.kind === "bubble") bd = Math.min(bd, _composedDist(cx, cy, p.x + p.w / 2, p.y + p.h / 2));
              else near = Math.min(near, _composedEdgeDist(x, y, w, h, p));
            }
            if (near > COMPOSED_DECO_NEAR_MM || bd < COMPOSED_BUBBLE_SPACING_MM) continue;
            gain = 10 * _composedContact(x, y, w, h, ctx.placed, ctx.W, ctx.H, ctx.gap) + 0.3 * bd + 8 * (cy / ctx.H);
            if (!best || gain > best.gain) best = { gain: gain, x: x, y: y, w: w, h: h, size: L };
          }
        }
      }
      if (!best) break;
      _composedPut(ctx, { kind: "bubble", x: best.x, y: best.y, w: best.w, h: best.h, size: best.size, motif: bubble.motifs[n] });
      n++;
    }
    return n;
  }

  // 사진이 못 들어갈 만큼 작은 틈에만 데코를 넣는다 (스티커 가장자리 COMPOSED_DECO_NEAR_MM 안).
  // 격자 후보까지 보는 이유: 데코는 이웃에 딱 붙지 않고 틈 가운데 떠 있는 자리가 더 자연스럽다.
  // 박스 크기는 스타일과 무관하다 — bubble 은 박스 안쪽 칼선 여백(payload.pad)만큼 작게 그린다 (박스를 키우면 데코가 덜 들어갔다).
  // 말풍선은 데코처럼 떨어뜨린다 (COMPOSED_DECO_SPACING_MM — 작은 데코가 말풍선 옆에 몰리지 않게).
  // 데코 박스 (mm) = 그림 + 2 × pad. 그림은 박스에서 pad 만큼 안쪽에 그려진다 (bubble = 칼선 여백, retro = 0).
  // 그림 사다리는 스타일이 정한다 (style.decoArt, 없으면 COMPOSED_DECO_SIZES_MM).
  function _composedDecoSizes(style, pad) {
    var art = (style && style.decoArt) ? style.decoArt : COMPOSED_DECO_SIZES_MM, out = [], i;
    for (i = 0; i < art.length; i++) out.push(Math.round((art[i] + 2 * pad) * 100) / 100);
    return out;
  }

  function _composedPlaceDecos(ctx, want) {
    var n = 0, best, zi, sz, xs, ys, xi, yi, x, y, cx, cy, near, decoD, i, p, gain, gx, gy;
    while (n < want) {
      best = null;
      for (zi = 0; zi < ctx.decoSizes.length; zi++) {
        sz = ctx.decoSizes[zi];
        xs = [];
        for (gx = 0; gx + sz <= ctx.W + EPS; gx += COMPOSED_DECO_GRID_MM) xs.push(gx);
        ys = [];
        for (gy = 0; gy + sz <= ctx.H + EPS; gy += COMPOSED_DECO_GRID_MM) ys.push(gy);
        for (xi = 0; xi < xs.length; xi++) {
          for (yi = 0; yi < ys.length; yi++) {
            x = xs[xi];
            y = ys[yi];
            ctx.ops++;
            if (!_composedFree(x, y, sz, sz, ctx.placed, ctx.W, ctx.H, ctx.gap)) continue;
            cx = x + sz / 2;
            cy = y + sz / 2;
            near = 99;
            decoD = 60;
            for (i = 0; i < ctx.placed.length; i++) {
              p = ctx.placed[i];
              if (p.kind === "deco" || p.kind === "bubble") decoD = Math.min(decoD, _composedDist(cx, cy, p.x + p.w / 2, p.y + p.h / 2));
              else near = Math.min(near, _composedEdgeDist(x, y, sz, sz, p));
            }
            if (near > COMPOSED_DECO_NEAR_MM || decoD < COMPOSED_DECO_SPACING_MM) continue;
            gain = 10 * _composedContact(x, y, sz, sz, ctx.placed, ctx.W, ctx.H, ctx.gap) +
                   0.5 * Math.min(decoD, 50) + 8 * (cy / ctx.H) + 0.8 * sz;
            if (!best || gain > best.gain) best = { gain: gain, x: x, y: y, sz: sz };
          }
        }
      }
      if (!best) break;
      _composedPut(ctx, { kind: "deco", x: best.x, y: best.y, w: best.sz, h: best.sz, motif: n });
      n++;
    }
    return n;
  }

  // 배치 한 판 — 결정적. input.layout = _composedLayoutSpec 결과 (스타일 · 이름 위치 · 섞기. 뒤집기는 _packComposed 가 한다).
  // 순서 = 이름(위 · 왼쪽/가운데/오른쪽) → 두 번째 이름(아래 · 반대쪽) → 등급 내림차순 슬롯(큰 것부터) → 말풍선 → 빈틈 추가 사진 → 데코.
  function _composedLayout(input) {
    var spec = input.layout ? input.layout : _composedLayoutSpec(null);
    var si = _composedStyleIndex(spec.style);
    var ctx = { W: input.W, H: input.H, gap: input.gap, rim: input.rim, photos: input.photos,
                decoSizes: input.decoSizes || COMPOSED_DECO_SIZES_MM,
                placed: [], copies: [], area: [], repel: [], missing: [], skipped: [], ops: 0,
                sameScale: _composedSameScale(input.photos.length),
                style: spec.style, pull: COMPOSED_STYLES[si].pull, seed: spec.seed, nameBottom: 0,
                nestOn: false, nestCache: {}, ribbon: input.ribbon || "" };
    ctx.dupMin = COMPOSED_DUP_MIN_MM * ctx.sameScale;
    var i, nm, nx, usable, slots, s, ph, cell, spot, cx4, cy4;
    for (i = 0; i < ctx.photos.length; i++) { ctx.copies.push(0); ctx.area.push(0); }
    // 맞물림 — 윤곽이 실려 온 사진이 하나라도 있으면 (격자는 줄을 맞추므로 박스 그대로)
    if (spec.style !== "grid") for (i = 0; i < ctx.photos.length; i++) if (ctx.photos[i].outline) ctx.nestOn = true;
    if (input.name) {
      nx = 0;
      if (spec.namePos === "center") nx = (ctx.W - input.name.w) / 2;
      else if (spec.namePos === "right") nx = ctx.W - input.name.w;
      nm = { kind: "name", x: nx, y: 0, w: input.name.w, h: input.name.h };
      _composedPut(ctx, nm);
      ctx.repel.push(nm);
      ctx.nameBottom = input.name.h;
    }
    // 두 번째 이름 (2026-09-23 사용자 — 첫 이름과 따로) — 사진보다 먼저 시트 아래 가장자리, 첫 이름의 반대쪽에 자리를 잡는다
    // (이름 왼쪽 → 오른쪽 아래 · 오른쪽 → 왼쪽 아래 · 가운데 → 가운데 아래). 사진을 다 놓은 뒤 빈틈에 넣어 보니
    // 47~105mm 폭이 들어갈 틈이 없어 18~35% 만 들어갔다. 큰 조각은 두 이름 모두에서 멀리 간다 (반발점).
    if (input.name && input.name2) {
      nx = (ctx.W - input.name2.w) / 2;
      if (spec.namePos === "left") nx = ctx.W - input.name2.w;
      else if (spec.namePos === "right") nx = 0;
      nm = { kind: "name2", x: nx, y: ctx.H - input.name2.h, w: input.name2.w, h: input.name2.h };
      _composedPut(ctx, nm);
      ctx.repel.push(nm);
    }
    // 격자는 장수 계획·자리 점수를 쓰지 않는다 — 칸 크기와 행 수를 따로 고른다.
    if (ctx.style === "grid") {
      _composedGridLayout(ctx, input);
      return ctx;
    }
    // 시트 네 모서리를 반발점으로 — 없으면 "가장 먼 자리"가 늘 구석이라 큰 조각이 귀퉁이로 몰린다.
    // 모으기·가장자리는 큰 조각이 가운데·가장자리로 가야 하므로 모서리를 막지 않는다.
    cx4 = [0, ctx.W, 0, ctx.W];
    cy4 = [0, 0, ctx.H, ctx.H];
    if (ctx.style !== "cluster" && ctx.style !== "frame") {
      for (i = 0; i < 4; i++) ctx.repel.push({ x: cx4[i], y: cy4[i], w: 0, h: 0 });
    }
    // 두 번째 이름 자리도 미리 빼 둔다 — 사다리가 시트를 다 채우면 들어갈 빈 곳이 없다.
    usable = ctx.W * ctx.H - (input.name ? input.name.w * input.name.h : 0) - (input.name2 ? input.name2.w * input.name2.h : 0);
    ctx.balance = input.balance === true;
    var plan = _composedPlanSlots(ctx.photos, input.mainIndex, usable, ctx.rim, input.spreadCount, input.dropCount, ctx.balance);
    ctx.gradeCounts = plan.counts;
    slots = plan.slots;
    for (i = 0; i < slots.length; i++) {
      s = slots[i];
      ph = ctx.photos[s.photo];
      cell = _composedCell(ph.aspect, s.inch, ctx.rim);
      if (s.fill) s.minSame = COMPOSED_FILL_SAME_MIN_MM * ctx.sameScale;
      spot = _composedBestSpot(ctx, s, cell.w, cell.h);
      // 장수 맞추기 — 계획이 이미 장수를 맞췄으므로 채움 조각이 빠지면 그 사진만 적어진다 (시뮬: 얼굴 4장 6·7·3·6).
      // 같은 사진 거리 조건을 풀고 한 번 더 찾는다 (자리 점수가 여전히 같은 사진에서 먼 곳을 고른다).
      if (!spot && ctx.balance && s.minSame > 0) {
        s.minSame = 0;
        spot = _composedBestSpot(ctx, s, cell.w, cell.h);
      }
      if (!spot) {
        // 채움 조각은 빠져도 사진은 이미 최소 장수를 가졌다 — 누락(재시도 대상)이 아니라 건너뜀으로 센다.
        if (s.fill) ctx.skipped.push(ph.letter + " " + s.inch + "\"");
        else ctx.missing.push(ph.letter + " " + s.inch + "\"");
        continue;
      }
      _composedPut(ctx, { kind: "photo", photo: s.photo, grade: s.grade, inch: s.inch,
                          x: spot.x, y: spot.y, w: cell.w, h: cell.h,
                          artW: cell.artW, artH: cell.artH, extra: false });
      if (s.spread) ctx.repel.push(ctx.placed[ctx.placed.length - 1]);
    }
    // 말풍선은 빈틈 추가 사진보다 먼저 (2026-09-17 사용자) — 데코 개수 안에서 센다.
    ctx.bubbles = (input.bubble && input.bubble.want > 0) ? _composedPlaceBubbles(ctx, input.bubble) : 0;
    ctx.extras = _composedPlaceExtras(ctx);
    if (input.decoWant > ctx.bubbles) _composedPlaceDecos(ctx, input.decoWant - ctx.bubbles);
    return ctx;
  }

  // 격자 (2026-10-18 사용자: "정렬 맞춰서 빽빽하게") — 크기마다 행을 맞춰 시트를 채운다.
  //  · 크기 범위(종류·직접)가 같은 사진끼리 한 크기. 범위가 다르면 크기도 다르게(가능한 한) → 크기마다 행을 나눈다 (큰 행 → 작은 행).
  //  · 크기 행 묶음 = 행 높이가 같다 (그 크기 사진들의 가장 큰 셀 높이). 칸 폭은
  //      - 가장 넓은 셀로 맞춰도 한 행 칸 수가 안 줄면 → 모두 같은 칸 = 열까지 맞는 격자 (얼굴처럼 비율이 비슷할 때)
  //      - 줄면 → 사진마다 자기 폭, 행 안에서 간격을 고르게 (커플·전신처럼 비율이 제각각일 때 — 같은 칸이면 반이 빈다)
  //    사진은 칸 가운데, 칼선은 지금처럼 누끼 윤곽.
  //  · 크기 조합 × 크기별 행 수를 다 세어 사진 박스 합(빈 높이가 적을수록 크다)이 가장 큰 판 — 사진마다 넓이가 벌어지거나
  //    크기가 범위 가운데(얼굴 1″ · 상반신 1.5″ …)에서 멀면 감점, 점수가 COMPOSED_GRID_TIE 안이면 스티커가 많은 판.
  //    채움만 보면 얼굴이 1.5″ 12장, 스티커 수만 보면 0.75″ 로 쏠렸다 (2026-10-18 시뮬).
  //    사진마다 1장 이상이어야 하고, COMPOSED_MIN_COPIES 장이 되는 판이 있으면 그런 판만 본다.
  //  · 사진은 칸 순서대로 돌아가며 (같은 격자에서 같은 사진이 위아래로 붙지 않게 행마다 밀어 준다). 섞기 번호 = 시작 사진.
  //  · 이름은 위, 작은 이름은 아래 (이름 자리 규칙 그대로) — 격자는 그 사이 높이. 데코·말풍선·빈틈 추가 사진은 없다.
  // 범위의 가운데 크기 (인치, 범위 양끝의 기하 평균) — 격자가 기본으로 고르는 크기.
  function _composedGridMid(window) {
    var lo = 0, hi = 0;
    for (var g = 0; g < COMPOSED_GRADES_IN.length; g++) {
      if (!window[g]) continue;
      if (!hi) hi = COMPOSED_GRADES_IN[g];
      lo = COMPOSED_GRADES_IN[g];
    }
    return Math.sqrt(lo * hi);
  }

  function _composedGridLayout(ctx, input) {
    var W = ctx.W, gap = ctx.gap, photos = ctx.photos, n = photos.length, G = COMPOSED_GRADES_IN.length;
    var top = input.name ? input.name.h + gap : 0;
    var bottom = (input.name && input.name2) ? ctx.H - input.name2.h - gap : ctx.H;
    var availH = bottom - top, i, g, k, c, r;
    // 범위가 같은 사진끼리 묶는다 (입력 순서, 메인이 앞)
    var order = [input.mainIndex], classes = [], keyOf = {}, key;
    for (i = 0; i < n; i++) if (i !== input.mainIndex) order.push(i);
    for (k = 0; k < n; k++) {
      i = order[k];
      key = "";
      for (g = 0; g < G; g++) key += photos[i].window[g] ? "1" : "0";
      if (keyOf["$" + key] === undefined) {
        keyOf["$" + key] = classes.length;
        classes.push({ window: photos[i].window, photos: [] });
      }
      classes[keyOf["$" + key]].photos.push(i);
    }
    var best = null, cands = [], pick = [], strict, topScore;
    // 한 판: 범위 묶음마다 등급 → 크기 행 묶음 → 행 수 나누기
    function tryCombo() {
      var groups = [], gi, gr, p, cell, used = {}, sumW;
      for (c = 0; c < classes.length; c++) {
        if (strict && used["$" + pick[c]]) return;   // 범위가 다른 묶음끼리 같은 크기
        used["$" + pick[c]] = true;
      }
      for (g = 0; g < G; g++) {
        gr = null;
        for (c = 0; c < classes.length; c++) {
          if (pick[c] !== g) continue;
          if (!gr) gr = { grade: g, inch: COMPOSED_GRADES_IN[g], photos: [], slotW: 0, slotH: 0, art: 0, caps: 0, off: 0 };
          for (k = 0; k < classes[c].photos.length; k++) gr.photos.push(classes[c].photos[k]);
        }
        if (!gr) continue;
        sumW = 0;
        for (k = 0; k < gr.photos.length; k++) {
          p = photos[gr.photos[k]];
          cell = _composedCell(p.aspect, gr.inch, ctx.rim);
          if (cell.w > gr.slotW) gr.slotW = cell.w;
          if (cell.h > gr.slotH) gr.slotH = cell.h;
          sumW += cell.w;
          gr.art += cell.artW * cell.artH;
          gr.caps += p.maxCopies > 0 ? p.maxCopies : 1e9;
          gr.off += Math.abs(Math.log(gr.inch / _composedGridMid(p.window)));
        }
        gr.art /= gr.photos.length;
        gr.cols = Math.floor((W + gap) / (gr.slotW + gap) + 1e-9);
        // 사진마다 자기 폭 — 칸 수는 평균 폭으로 어림한다 (실제 자리에서 한두 칸 덜 들어갈 수 있다)
        k = Math.floor((W + gap) / (sumW / gr.photos.length + gap) + 1e-9);
        gr.flow = k > gr.cols;
        if (gr.flow) gr.cols = k;
        if (gr.cols < 1 || gr.slotH > availH + 1e-9) return;
        groups.push(gr);
      }
      var rows = [];
      for (gi = 0; gi < groups.length; gi++) rows.push(1);
      // 행 수 — 크기 행 묶음마다 1행 이상, 높이 합 ≤ availH
      function walk(gi2, usedH) {
        var rr, h, cand;
        if (gi2 === groups.length) {
          cand = scoreRows(groups, rows);
          if (cand) cands.push(cand);
          return;
        }
        for (rr = 1; ; rr++) {
          h = usedH + (usedH > 0 ? gap : 0) + rr * groups[gi2].slotH + (rr - 1) * gap;
          if (h > availH + 1e-9) break;
          rows[gi2] = rr;
          walk(gi2 + 1, h);
        }
      }
      walk(0, 0);
    }
    function scoreRows(groups, rows) {
      var gi, slots, per, minC = 1e9, lo = 1e9, hi = 0, art = 0, count = 0, off = 0, out = [];
      for (gi = 0; gi < groups.length; gi++) {
        slots = Math.min(rows[gi] * groups[gi].cols, groups[gi].caps);
        if (slots < groups[gi].photos.length) return null;
        per = slots / groups[gi].photos.length;
        minC = Math.min(minC, Math.floor(per));
        lo = Math.min(lo, per * groups[gi].art);   // 사진별 넓이로 비교 — 큰 사진은 장수가 적은 게 맞다
        hi = Math.max(hi, per * groups[gi].art);
        art += slots * groups[gi].art;
        count += slots;
        off += groups[gi].off;
        out.push({ grade: groups[gi].grade, inch: groups[gi].inch, photos: groups[gi].photos, slotW: groups[gi].slotW,
                   slotH: groups[gi].slotH, cols: groups[gi].cols, flow: groups[gi].flow, rows: rows[gi] });
      }
      // 최소 장수를 채운 판은 늘 그렇지 못한 판보다 앞. 사진마다 넓이(장수 × 크기)가 크게 벌어지면 감점 (얼굴 2장 · 상반신 10장 같은 판).
      return { score: art / (W * availH) - COMPOSED_GRID_BALANCE * (1 - lo / hi) - COMPOSED_GRID_MID * off / n +
                      (minC >= COMPOSED_MIN_COPIES ? 1 : 0),
               count: count, groups: out };
    }
    function enumerate(ci) {
      if (ci === classes.length) { tryCombo(); return; }
      for (var gg = 0; gg < G; gg++) {
        if (!classes[ci].window[gg]) continue;
        pick[ci] = gg;
        enumerate(ci + 1);
      }
    }
    for (c = 0; c < classes.length; c++) pick.push(-1);
    strict = classes.length > 1;
    enumerate(0);
    if (!cands.length && strict) { strict = false; enumerate(0); }
    // 가장 높은 점수에서 COMPOSED_GRID_TIE 안의 판 중 스티커가 가장 많은 판 (같으면 점수 높은 판, 그것도 같으면 먼저 센 판)
    topScore = -1e9;
    for (i = 0; i < cands.length; i++) if (cands[i].score > topScore) topScore = cands[i].score;
    for (i = 0; i < cands.length; i++) {
      if (cands[i].score < topScore - COMPOSED_GRID_TIE) continue;
      if (!best || cands[i].count > best.count || (cands[i].count === best.count && cands[i].score > best.score + 1e-9)) best = cands[i];
    }
    if (!best) throw new Error("격자에 들어갈 크기가 없습니다 (이름 아래 높이 " + Math.round(availH) + "mm)");
    // 자리 — 남는 높이는 행 사이(와 위아래)에 고르게, 남는 폭은 칸 사이(와 양끝)에 고르게
    var bands = best.groups, totalRows = 0, usedH = 0, vgap, y, b, band, cnt, shift, next, row, rowW, hgap, x, ph, cell, j;
    for (b = 0; b < bands.length; b++) { totalRows += bands[b].rows; usedH += bands[b].rows * bands[b].slotH; }
    vgap = (availH - usedH) / (totalRows + 1);
    if (vgap >= gap - 1e-9) y = top + vgap;
    else if (totalRows > 1) { vgap = (availH - usedH) / (totalRows - 1); y = top; }
    else { vgap = 0; y = top + (availH - usedH) / 2; }
    ctx.gradeCounts = [];
    for (g = 0; g < G; g++) ctx.gradeCounts.push(0);
    // 다음 사진 — 칸 순서대로 돈다. 장수 상한에 닿은 사진은 빼고 남은 사진끼리 돈다 (다 닿았으면 -1) —
    // 건너뛰기만 하면 그 자리를 바로 다음 사진이 다 가져가 장수가 3 · 14 · 8 로 벌어졌다.
    function nextPhoto(list, at) {
      var open = [];
      for (var t = 0; t < list.length; t++) {
        if (!(photos[list[t]].maxCopies > 0) || ctx.copies[list[t]] < photos[list[t]].maxCopies) open.push(list[t]);
      }
      return open.length ? open[at % open.length] : -1;
    }
    for (b = 0; b < bands.length; b++) {
      band = bands[b];
      cnt = band.photos.length;
      shift = (!band.flow && band.cols % cnt === 0 && cnt > 1) ? 1 : 0;   // 열 수가 사진 수의 배수면 행마다 한 칸 민다
      next = ctx.seed || 0;
      for (r = 0; r < band.rows; r++) {
        // 이 행에 들어갈 사진 (같은 칸이면 cols 개, 자기 폭이면 폭이 찰 때까지)
        row = [];
        rowW = 0;
        for (c = 0; c < band.cols; c++) {
          i = nextPhoto(band.photos, next + r * shift);
          if (i < 0) break;
          cell = _composedCell(photos[i].aspect, band.inch, ctx.rim);
          k = band.flow ? cell.w : band.slotW;
          if (row.length && rowW + gap + k > W + 1e-9) break;
          row.push({ photo: i, cell: cell, w: k });
          rowW += (row.length > 1 ? gap : 0) + k;
          ctx.copies[i] = ctx.copies[i] + 1;   // nextPhoto 가 상한을 보도록 바로 센다 (_composedPut 이 다시 세므로 아래에서 되돌린다)
          next++;
        }
        for (j = 0; j < row.length; j++) ctx.copies[row[j].photo] = ctx.copies[row[j].photo] - 1;
        rowW -= (row.length - 1) * gap;
        // 같은 칸 격자는 모든 행이 같은 칸 수로 (열이 맞게) — 남는 폭은 칸 수 기준
        k = band.flow ? row.length : band.cols;
        hgap = (W - (band.flow ? rowW : k * band.slotW)) / (k + 1);
        if (hgap >= gap - 1e-9) x = hgap;
        else if (k > 1) { hgap = (W - (band.flow ? rowW : k * band.slotW)) / (k - 1); x = 0; }
        else { hgap = 0; x = (W - (band.flow ? rowW : band.slotW)) / 2; }
        for (j = 0; j < row.length; j++) {
          ph = row[j];
          _composedPut(ctx, { kind: "photo", photo: ph.photo, grade: band.grade, inch: band.inch,
                              x: x + (ph.w - ph.cell.w) / 2, y: y + (band.slotH - ph.cell.h) / 2,
                              w: ph.cell.w, h: ph.cell.h, artW: ph.cell.artW, artH: ph.cell.artH, extra: false });
          ctx.gradeCounts[band.grade]++;
          x += ph.w + hgap;
        }
        y += band.slotH + vgap;
      }
    }
    ctx.bubbles = 0;
    ctx.extras = 0;
  }

  // 데코 모양 — 스타일 순서(decoOrder)를 start 자리부터 돌며 아직 안 쓴 것 (다 쓰면 처음부터).
  // start = 시작 자리 (_composedDecoStart, 없으면 0). start 0 이면 예전 결과 그대로 (retro 는 order[k % n]).
  // 글씨 말풍선은 작은 칸에 넣지 않는다 — 따로 큰 자리에 넣는다 (_composedPlaceBubbles · _composedBubblePlan).
  function _composedDecoMotif(style, used, start) {
    var order = style.decoOrder, len = order.length, pass, i, n;
    var s0 = (start > 0) ? Math.floor(start) % len : 0;
    for (pass = 0; pass < 2; pass++) {
      for (i = 0; i < len; i++) {
        n = order[(s0 + i) % len];
        if (used["$" + n]) continue;
        used["$" + n] = true;
        return n;
      }
      for (i = 0; i < len; i++) used["$" + order[i]] = false;   // 한 바퀴 다 썼다 — 다시 처음부터
    }
    return order[s0];
  }

  // 스티커 이름 → 0~65520 정수. 이름 글자(대문자)만 쓴다 — 배치와 상관없이 미리보기와 Illustrator 가 같은 값을 얻는다.
  function _composedNameHash(heroSpec) {
    var h = 0, i, s;
    if (!heroSpec || !heroSpec.chars) return 0;
    s = heroSpec.chars.join("");
    for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 65521;
    return h;
  }

  // 데코 시작 자리 (2026-09-17 사용자) — 스티커 이름마다 다른 데코로 시작하고, 다음 시트는 앞 시트가 쓸 수 있는
  // COMPOSED_DECO_MAX 칸 바로 뒤에서 이어 간다 → 순서가 그 두 배 이상이면 두 장까지 시트끼리 데코가 겹치지 않는다
  // (모자라면 셋째 장부터 다시 돈다). 예전에는 시트마다 순서 맨 앞에서 시작해 앞 몇 종만 나왔고, 여러 장 주문은 시트마다
  // 데코가 같았다. sheetIndex = 몇 번째 시트인지 (0부터, 없으면 0).
  function _composedDecoStart(heroSpec, sheetIndex) {
    var style = heroSpec ? _nameStyle(heroSpec.nameStyle) : null, len, k;
    if (!style || !heroSpec.chars) return 0;
    len = style.decoOrder.length;
    k = (sheetIndex > 0) ? Math.floor(sheetIndex) : 0;
    return (_composedNameHash(heroSpec) % len + k * Math.min(COMPOSED_DECO_MAX, len)) % len;
  }

  // 말풍선 시작 자리 — 데코와 같은 규칙으로 시트마다 COMPOSED_BUBBLE_MAX 칸씩 (여섯 종이면 세 장까지 겹치지 않는다).
  function _composedBubbleStart(heroSpec, sheetIndex) {
    var style = heroSpec ? _nameStyle(heroSpec.nameStyle) : null, len, k;
    if (!style || !heroSpec.chars || !style.bubbleOrder || !style.bubbleOrder.length) return 0;
    len = style.bubbleOrder.length;
    k = (sheetIndex > 0) ? Math.floor(sheetIndex) : 0;
    return (_composedNameHash(heroSpec) % len + k * Math.min(COMPOSED_BUBBLE_MAX, len)) % len;
  }

  // 이번 시트 말풍선 — start 자리부터 want 개 (순서 길이까지). 반환 { want, motifs, aspects }.
  // 표에 비율이 없는 모양은 조용히 넘기지 않고 멈춘다 (라이브러리를 고치고 표를 안 고친 것).
  function _composedBubblePlan(style, start, want) {
    var order = style.bubbleOrder, out = { want: 0, motifs: [], aspects: [] }, i, n, a;
    if (!order || !order.length || !(want > 0)) return out;
    for (i = 0; i < want && i < order.length; i++) {
      n = order[(Math.floor(start) + i) % order.length];
      a = style.bubbleAspect ? style.bubbleAspect[n] : 0;
      if (!(a > 0) || !isFinite(a)) throw new Error("말풍선 '" + n + "' 의 그림 비율이 표에 없습니다 (" + style.key + ")");
      out.motifs.push(n);
      out.aspects.push(a);
    }
    out.want = out.motifs.length;
    return out;
  }

  // 남은 빈 곳 중 가장 큰 정사각형의 한 변(mm, 1mm 격자). 클수록 시트에 죽은 공간이 있다는 뜻.
  function _composedLargestEmpty(placed, W, H, gap) {
    var gw = Math.floor(W), gh = Math.floor(H), blocked = [], dp = [], i, x, y, x0, x1, y0, y1, p, up, left, ul, best = 0;
    for (i = 0; i < gw * gh; i++) { blocked.push(0); dp.push(0); }
    for (i = 0; i < placed.length; i++) {
      p = placed[i];
      x0 = Math.max(0, Math.floor(p.x - gap));
      x1 = Math.min(gw, Math.ceil(p.x + p.w + gap));
      y0 = Math.max(0, Math.floor(p.y - gap));
      y1 = Math.min(gh, Math.ceil(p.y + p.h + gap));
      for (y = y0; y < y1; y++) { for (x = x0; x < x1; x++) blocked[y * gw + x] = 1; }
    }
    for (y = 0; y < gh; y++) {
      for (x = 0; x < gw; x++) {
        i = y * gw + x;
        if (blocked[i]) continue;
        up = y > 0 ? dp[i - gw] : 0;
        left = x > 0 ? dp[i - 1] : 0;
        ul = (x > 0 && y > 0) ? dp[i - gw - 1] : 0;
        dp[i] = 1 + Math.min(up, Math.min(left, ul));
        if (dp[i] > best) best = dp[i];
      }
    }
    return best;
  }

  // 판 요약 (보고용). v1 의 변형 비교 점수는 없앴다 — 배치가 결정적이라 비교할 대상이 없다.
  function _composedEvaluate(ctx) {
    var i, j, p, q, d, minDup = 999, photos = 0, decos = 0, bubbles = 0, extras = 0, area = 0, artArea = 0;
    var list = [];
    for (i = 0; i < ctx.placed.length; i++) {
      p = ctx.placed[i];
      if (p.kind === "deco") { decos++; continue; }
      if (p.kind === "bubble") { bubbles++; continue; }
      if (p.kind !== "photo") continue;
      photos++;
      if (p.extra) extras++;
      area += p.w * p.h;
      artArea += p.artW * p.artH;
      list.push(p);
    }
    for (i = 0; i < list.length; i++) {
      for (j = 0; j < i; j++) {
        if (list[i].photo !== list[j].photo) continue;
        d = _composedDist(list[i].x + list[i].w / 2, list[i].y + list[i].h / 2,
                          list[j].x + list[j].w / 2, list[j].y + list[j].h / 2);
        if (d < minDup) minDup = d;
      }
    }
    q = _composedLargestEmpty(ctx.placed, ctx.W, ctx.H, ctx.gap);
    return { photos: photos, extras: extras, decos: decos, bubbles: bubbles, minDup: minDup, hole: q,
             cellFill: area / (ctx.W * ctx.H), artFill: artArea / (ctx.W * ctx.H) };
  }

  // 칼선 비율 = (relW / relH) × 캔버스 비율. 캐시 값이 비정상이면 null — 호출부가 사진 이름과 함께 멈춘다.
  // (하린_25_S.evcut 처럼 relW/relH 가 0.0001 인 손상 기록이 실제로 있다. 크기를 여기서 정하므로 그냥 쓰면 안 된다.
  //  이준_02_MED.evcut 은 실루엣에서 떨어진 얼룩을 칼선으로 잡아 폭 3% 였다 — 2026-09-22 _largestTraceShape 로 고침.)
  function _composedCutAspect(canvasAspect, cutInfo) {
    if (!cutInfo || !(canvasAspect > 0) || !isFinite(canvasAspect)) return 0;
    var rw = cutInfo.relW, rh = cutInfo.relH;
    if (!isFinite(rw) || !isFinite(rh) || !isFinite(cutInfo.relL) || !isFinite(cutInfo.relT)) return 0;
    if (rw < COMPOSED_CUT_REL_MIN || rw > 1.01 || rh < COMPOSED_CUT_REL_MIN || rh > 1.01) return 0;
    // 백만분의 1 로 맞춘다 — .evcut 숫자를 Illustrator 와 미리보기(Python)가 따로 읽어 마지막 자리가 달라도 같은 판이 나오게.
    return Math.round((rw / rh) * canvasAspect * 1e6) / 1e6;
  }

  // 미리보기와 시트 생성이 함께 쓰는 배치 영역 (pt) — 같은 식으로 계산해야 같은 판이 나온다 (_runComposed 참고).
  function _composedPreviewBin() {
    return { w: (COMPOSED_PREVIEW_BODY_MM[0] - 2 * BODY_PADDING_X_MM) * MM_TO_PT,
             h: (COMPOSED_PREVIEW_BODY_MM[1] - 2 * BODY_PADDING_Y_MM) * MM_TO_PT };
  }

  // 메인 사진 index. 기본 = 목록 첫 사진, 운영자가 고른 base 가 있으면 그것. 선택 밖이면 -1.
  function _composedMainIndex(pairsArg, mainBase) {
    if (!mainBase) return 0;
    for (var i = 0; i < pairsArg.length; i++) if (pairsArg[i].base === mainBase) return i;
    return -1;
  }

  // 실제 칼선 bounds 를 계획 셀에 딱 맞추는 균일 배율·중심 이동 (늘리기·줄이기 둘 다).
  // bounds = Illustrator [L, T, R, B] (y 위로). cellTop 도 AI 좌표. 사진과 칼선에 같은 매트릭스를 쓴다.
  function _composedFitAdjustment(bounds, cellX, cellTop, cellW, cellH) {
    var bw = bounds[2] - bounds[0], bh = bounds[1] - bounds[3];
    if (!isFinite(bw) || !isFinite(bh) || !(bw > 0) || !(bh > 0)) throw new Error("실제 칼선 크기가 0 이하입니다");
    return { cx: (bounds[0] + bounds[2]) / 2, cy: (bounds[1] + bounds[3]) / 2,
             scale: Math.min(cellW / bw, cellH / bh), tx: cellX + cellW / 2, ty: cellTop - cellH / 2 };
  }

  // 엔진과 별개로 결과를 다시 검사한다 (치수·시트 밖·간격·등급 구성·누락 보고).
  function _composedValidate(res, pairsArg, binW, binH, gap) {
    var eps = 0.001 * MM_TO_PT, boxes = [], i, j, a, ba, bb, sepX, sepY, want, got, g, ok, sh;
    for (i = 0; i < res.placed.length; i++) {
      a = res.placed[i];
      if (!isFinite(a.x) || !isFinite(a.y) || !(a.w > 0) || !(a.h > 0)) return "비정상 박스: " + a.payload.base;
      if (a.x < -eps || a.y < -eps || a.x + a.w > binW + eps || a.y + a.h > binH + eps) return "박스가 시트 영역을 벗어남: " + a.payload.base;
      if (a.rotated) return "사진 회전 금지: " + a.payload.base;
      ok = false;
      for (g = 0; g < COMPOSED_GRADES_IN.length; g++) if (COMPOSED_GRADES_IN[g] === a.inch) ok = true;
      if (!ok) return "사다리에 없는 인치: " + a.payload.base + " " + a.inch;
      if (COMPOSED_GRADES_IN[a.grade] !== a.inch) return "등급과 인치가 안 맞음: " + a.payload.base + " " + a.inch;
      if (res.windows && res.windows[a.photo] && !res.windows[a.photo][a.grade]) {
        return "크기 범위 밖: " + a.payload.base + " " + a.inch + "\" (" +
          ((res.ranges && res.ranges[a.photo]) ? "직접 " + _composedRangeLabel(res.ranges[a.photo]) : _composedTypeLabel(res.types[a.photo])) + ")";
      }
      // 셀 = 사진 박스 + 2×rim 이 계약이다. 어긋나면 Illustrator 쪽 fit 이 틀어진다.
      if (Math.abs(a.w - (a.artW + 2 * res.rimPt)) > eps || Math.abs(a.h - (a.artH + 2 * res.rimPt)) > eps) {
        return "셀과 사진 박스가 안 맞음: " + a.payload.base;
      }
      // 긴 변 = 등급 인치 (짧은 변 하한에 걸린 경우만 예외 — 그때는 더 커진다).
      if (Math.max(a.artW, a.artH) < a.inch * 25.4 * MM_TO_PT - eps) return "긴 변이 등급보다 작음: " + a.payload.base + " " + a.inch;
      boxes.push({ x: a.x, y: a.y, w: a.w, h: a.h, name: a.payload.base + " " + a.inch + "\"" });
      // 맞물림 판은 윤곽으로 간격을 잰다 (윤곽 ↔ 윤곽 = 간격 + 양쪽 흰 테두리 · 윤곽 ↔ 박스 = 간격 + 그 사진의 흰 테두리)
      if (res.nested) {
        sh = _composedManualShapes(res, a);
        if (sh) { boxes[boxes.length - 1].shapes = sh.shapes; boxes[boxes.length - 1].rim = sh.rim + sh.pad; }
      }
    }
    for (i = 0; i < res.decos.length; i++) {
      a = res.decos[i];
      if (a.x < -eps || a.y < -eps || a.x + a.w > binW + eps || a.y + a.h > binH + eps) return "데코가 시트 영역을 벗어남";
      boxes.push({ x: a.x, y: a.y, w: a.w, h: a.h, name: "데코 " + a.payload.deco });
    }
    if (res.nameBox) {
      a = res.nameBox;
      if (a.x < -eps || a.y < -eps || a.x + a.w > binW + eps || a.y + a.h > binH + eps) return "이름이 시트 영역을 벗어남";
      boxes.push({ x: a.x, y: a.y, w: a.w, h: a.h, name: "이름" });
    }
    if (res.name2Box) {
      a = res.name2Box;
      if (a.x < -eps || a.y < -eps || a.x + a.w > binW + eps || a.y + a.h > binH + eps) return "작은 이름이 시트 영역을 벗어남";
      boxes.push({ x: a.x, y: a.y, w: a.w, h: a.h, name: "작은 이름" });
    }
    for (i = 0; i < boxes.length; i++) {
      for (j = 0; j < i; j++) {
        ba = boxes[i];
        bb = boxes[j];
        sepX = ba.x + ba.w + gap <= bb.x + eps || bb.x + bb.w + gap <= ba.x + eps;
        sepY = ba.y + ba.h + gap <= bb.y + eps || bb.y + bb.h + gap <= ba.y + eps;
        if (!sepX && !sepY && (ba.shapes || bb.shapes) && !_composedManualClose(ba, bb, gap, 0)) continue;
        if (!sepX && !sepY) return ((ba.shapes || bb.shapes) ? "칼선 간격 " : "박스 간격 ") + (gap / MM_TO_PT) + "mm 미만: " + ba.name + " / " + bb.name;
      }
    }
    // 계획 장수 = 실제 배치 + 누락. 조용히 빠지는 슬롯이 없어야 한다.
    want = 0;
    for (g = 0; g < res.gradeCounts.length; g++) want += res.gradeCounts[g];
    got = res.placed.length - res.extras;
    var skippedN = res.skipped ? res.skipped.length : 0;
    if (got + res.missing.length + skippedN !== want) {
      return "계획 " + want + "장 · 배치 " + got + "장 · 누락 보고 " + res.missing.length + "장 · 건너뜀 " + skippedN + "장 — 합이 안 맞음";
    }
    if (res.extras > COMPOSED_EXTRA_MAX) return "추가 사진 상한 초과: " + res.extras + "장";
    return "";
  }

  // Composed 배치 입구 (시트 한 장). pairsArg = 이 시트의 사진 1~COMPOSED_PER_SHEET 장(선택 순서),
  // 각 pair.cutAspect(없으면 pair.aspect). 더 많으면 호출부가 _composedDeal 로 먼저 나눈다.
  // extras = { hero: {w, h} (pt) | null, decoWant, rimPt, layout (배치 선택 — 없으면 기본),
  //            bubbleWant · bubbleStart (말풍선 개수 · 시작 자리 — 없으면 말풍선 없음, 데코 개수 안에서 센다),
  //            name2: { w, h, pad, spec } | null (두 번째 이름 — 없으면 예전 판 그대로) }.
  // 반환 좌표·치수는 pt (body 좌상단 원점, y 아래로). res.layout = 정리된 배치 선택, res.sig = 배치 지문.
  function _packComposed(pairsArg, mainIndex, binW, binH, gap, extras) {
    if (!pairsArg || pairsArg.length < 1 || pairsArg.length > COMPOSED_PER_SHEET) {
      throw new Error("Composed 시트 한 장의 사진은 1~" + COMPOSED_PER_SHEET + "장입니다 (지금 " + (pairsArg ? pairsArg.length : 0) + "장).");
    }
    if (!(mainIndex >= 0) || mainIndex >= pairsArg.length) throw new Error("메인 사진 index 가 범위를 벗어났습니다: " + mainIndex);
    if (!(binW > 0) || !(binH > 0) || !(gap >= 0) || !isFinite(binW + binH + gap)) throw new Error("유효하지 않은 시트 영역 또는 간격");
    if (!extras) extras = {};
    var layout = _composedLayoutSpec(extras.layout);
    if (!layout) throw new Error("배치 선택 값이 이상합니다 (스타일·이름 위치·좌우 바꿈·섞기 번호)");
    var nameStyle = _nameStyle(extras.nameStyle);
    if (!nameStyle) throw new Error("알 수 없는 이름 스타일: " + extras.nameStyle);
    var start = new Date().getTime(), i, photos = [], aspect, rng, cap, balance = false, kind;
    // 장수 맞추기 — 사진에 실려 온다 (배치 변형·후보도 같은 사진 목록을 쓰므로 한 곳에서 켜진다). 격자는 장수 계획을 안 써서 해당 없음.
    for (i = 0; i < pairsArg.length; i++) if (pairsArg[i].balance === true) balance = true;
    // 리본 — 주문 보드는 사진에 싣는다 (배치 변형·후보가 같은 사진 목록을 쓰므로). 맞물림 판에서만 쓰인다 (흰 판까지 띄운다).
    var ribbonKey = "";
    for (i = 0; i < pairsArg.length; i++) if (!ribbonKey && _composedRibbon(pairsArg[i].ribbon)) ribbonKey = pairsArg[i].ribbon;
    if (layout.style === "grid") balance = false;
    for (i = 0; i < pairsArg.length; i++) {
      aspect = pairsArg[i].cutAspect > 0 ? pairsArg[i].cutAspect : pairsArg[i].aspect;
      if (!(aspect > 0) || !isFinite(aspect)) throw new Error("사진 비율을 알 수 없습니다: " + pairsArg[i].base);
      rng = null;
      if (pairsArg[i].sizeRange) {
        rng = _composedSizeRange(pairsArg[i].sizeRange);
        if (!rng) throw new Error("크기 범위 값이 이상합니다: " + pairsArg[i].base);
      }
      cap = 0;
      if (pairsArg[i].maxCopies) {
        cap = _composedCopyCap(pairsArg[i].maxCopies);
        if (!cap) throw new Error("장수 상한 값이 이상합니다: " + pairsArg[i].base);
      }
      kind = pairsArg[i].shotType || COMPOSED_TYPE_NONE;
      photos.push({ index: i, letter: "ABCDEF".charAt(i), aspect: aspect,
                    type: kind, range: rng, maxCopies: cap,
                    window: rng ? _composedRangeWindow(rng) : (balance ? _composedBalanceWindow(kind) : _composedTypeWindow(kind)) });
      _composedNestPhoto(photos[i], pairsArg[i], layout.mirror && layout.style !== "grid");
    }
    var hero = null, name2 = null;
    if (extras.hero && extras.hero.w > 0 && extras.hero.h > 0) hero = { w: extras.hero.w / MM_TO_PT, h: extras.hero.h / MM_TO_PT };
    // 두 번째 이름은 첫 이름이 있을 때만 (_composedPackExtras 가 스펙과 함께 준다 — 없거나 null 이면 예전 판 그대로).
    if (hero && extras.name2 && extras.name2.w > 0 && extras.name2.h > 0) {
      name2 = { w: extras.name2.w / MM_TO_PT, h: extras.name2.h / MM_TO_PT };
    }
    var decoWant = 0;
    if (hero && extras.decoWant > 0) decoWant = extras.decoWant;
    var rimMm = (extras.rimPt > 0) ? extras.rimPt / MM_TO_PT : 0;
    // 이름·데코 박스 안쪽 여백 (bubble = 칼선 여백). 이름 박스 치수에는 이미 들어 있고(_composedPackExtras),
    // 데코 박스는 크기 그대로 — 둘 다 그리기가 이만큼 안쪽에 그린다.
    var namePad = (hero && extras.hero.pad > 0) ? extras.hero.pad : 0;
    var decoPad = (hero && extras.decoPad > 0) ? extras.decoPad : 0;
    var decoStart = (extras.decoStart > 0 && isFinite(extras.decoStart)) ? Math.floor(extras.decoStart) : 0;
    var bubbleStart = (extras.bubbleStart > 0 && isFinite(extras.bubbleStart)) ? Math.floor(extras.bubbleStart) : 0;
    var bubbleWant = (decoWant > 0 && extras.bubbleWant > 0) ? Math.min(Math.floor(extras.bubbleWant), COMPOSED_BUBBLE_MAX, decoWant) : 0;
    var bubble = _composedBubblePlan(nameStyle, bubbleStart, bubbleWant);
    bubble.pad = decoPad / MM_TO_PT;
    var input = { W: binW / MM_TO_PT, H: binH / MM_TO_PT, gap: gap / MM_TO_PT, rim: rimMm, photos: photos,
                  mainIndex: mainIndex, name: hero, name2: name2, decoWant: decoWant, layout: layout, bubble: bubble,
                  balance: balance,
                  ribbon: _composedRibbon(extras.ribbon) ? extras.ribbon : ribbonKey,   // 맞물림: 리본 흰 판도 칼선이다 (보드는 사진에 싣는다)
                  decoSizes: _composedDecoSizes(nameStyle, decoPad / MM_TO_PT) };   // decoPad 는 pt — 박스 계산은 mm
    // 계획한 조각이 다 안 들어가면(빠진 슬롯) 먼저 ④에서 마지막에 넣은 조각을 1~2장 빼고 다시 돌린다 —
    // 곧장 분산을 줄이면 작은 얼굴들이 한곳에 뭉쳤다(EVS-1007 실측 21mm). 그래도 안 되면 분산을 줄인다.
    // 덜 빠진 판을 쓴다 (보통은 한두 판으로 끝).
    var spreadTries = [COMPOSED_SPREAD_COUNT, COMPOSED_SPREAD_COUNT, COMPOSED_SPREAD_COUNT, Math.ceil(COMPOSED_SPREAD_COUNT / 2), 0];
    var dropTries = [0, 1, 2, 0, 0], st = null, tryIdx, cand, runs = 0, opsAll = 0, better;
    // 장수 맞추기 — 채움 조각이 자리가 없어 빠지면(건너뜀) 그 사진만 적어진다. 빠진 조각이 장수를 벌렸으면 마지막에 넣은 조각을
    // 더 빼 보고(계획은 넣은 순서 어디서 끊어도 균형이다) 같은 종류 안 차이가 가장 작은 판을 쓴다 (같으면 스티커가 많은 판).
    if (balance) {
      spreadTries = [COMPOSED_SPREAD_COUNT, COMPOSED_SPREAD_COUNT, COMPOSED_SPREAD_COUNT, COMPOSED_SPREAD_COUNT, COMPOSED_SPREAD_COUNT,
                     Math.ceil(COMPOSED_SPREAD_COUNT / 2), 0];
      dropTries = [0, 1, 2, 3, 4, 0, 0];
    }
    for (tryIdx = 0; tryIdx < spreadTries.length; tryIdx++) {
      input.spreadCount = spreadTries[tryIdx];
      input.dropCount = dropTries[tryIdx];
      cand = _composedLayout(input);
      runs++;
      opsAll += cand.ops;
      if (balance) cand.balanceGap = _composedBalanceGap(photos, cand.copies);
      better = !st || cand.missing.length < st.missing.length;
      if (balance && st && cand.missing.length === st.missing.length) {
        better = cand.balanceGap < st.balanceGap || (cand.balanceGap === st.balanceGap && _composedPhotoCount(cand) > _composedPhotoCount(st));
      }
      if (better) { st = cand; st.spreadCount = spreadTries[tryIdx]; }
      if (st.missing.length === 0 && (!balance || st.balanceGap <= 1)) break;
    }
    var ev = _composedEvaluate(st);
    var placed = [], decos = [], nameBox = null, name2Box = null, counts = [], area = 0, extraCount = 0, p, box, types = [], windows = [], ranges = [];
    var decoUsed = {}, bubbleCount = 0;
    for (i = 0; i < photos.length; i++) {
      counts.push(0);
      types.push(photos[i].type);
      windows.push(photos[i].window);
      ranges.push(photos[i].range);
    }
    for (i = 0; i < st.placed.length; i++) {
      p = st.placed[i];
      box = { x: p.x * MM_TO_PT, y: p.y * MM_TO_PT, w: p.w * MM_TO_PT, h: p.h * MM_TO_PT };
      if (p.kind === "photo") {
        placed.push({ x: box.x, y: box.y, w: box.w, h: box.h, payload: pairsArg[p.photo], photo: p.photo,
                      grade: p.grade, inch: p.inch, artW: p.artW * MM_TO_PT, artH: p.artH * MM_TO_PT,
                      extra: p.extra, rotated: false });
        counts[p.photo]++;
        area += box.w * box.h;
        if (p.extra) extraCount++;
      } else if (p.kind === "deco") {
        decos.push({ x: box.x, y: box.y, w: box.w, h: box.h,
                     payload: { base: "__DECO_" + (decos.length + 1) + "__", isDeco: true,
                                deco: _composedDecoMotif(nameStyle, decoUsed, decoStart),
                                style: nameStyle.key, pad: decoPad } });
      } else if (p.kind === "bubble") {
        // 말풍선도 데코 목록에 (그리기·미리보기·검사가 같은 길을 탄다). sizeMm = 그림의 긴 변.
        decos.push({ x: box.x, y: box.y, w: box.w, h: box.h,
                     payload: { base: "__DECO_" + (decos.length + 1) + "__", isDeco: true, bubble: true, sizeMm: p.size,
                                deco: p.motif, style: nameStyle.key, pad: decoPad } });
        bubbleCount++;
      } else if (p.kind === "name") {
        nameBox = box;
      } else if (p.kind === "name2") {
        name2Box = box;
      }
    }
    if (layout.mirror) {
      _composedMirrorBoxes(placed, binW);
      _composedMirrorBoxes(decos, binW);
      if (nameBox) _composedMirrorBoxes([nameBox], binW);
      if (name2Box) _composedMirrorBoxes([name2Box], binW);
    }
    var res = { placed: placed, decos: decos, nameBox: nameBox, counts: counts, area: area, rimPt: rimMm * MM_TO_PT,
                fill: area / (binW * binH), extras: extraCount, missing: st.missing, skipped: st.skipped,
                gradeCounts: st.gradeCounts, types: types, windows: windows, ranges: ranges, evaluation: ev, ops: opsAll,
                runs: runs, spreadCount: st.spreadCount, layout: layout, nameStyle: nameStyle.key, namePad: namePad,
                decoStart: decoStart, bubbleStart: bubbleStart, bubbles: bubbleCount,
                // 두 번째 이름 — name2Box 가 없으면 자리가 없어 못 넣은 것 (name2Missing, 완료 창이 알린다)
                name2Box: name2Box, name2Pad: (name2 && extras.name2.pad > 0) ? extras.name2.pad : 0,
                name2Spec: (name2 && extras.name2.spec) ? extras.name2.spec : null,
                name2Missing: !!(name2 && !name2Box),
                mainIndex: mainIndex, method: "composed", balance: balance, ms: new Date().getTime() - start };
    // 맞물림 판 — 검증이 윤곽(+ 리본 흰 판)으로 간격을 잰다 (_composedManualShapes 가 읽는다).
    if (st.nestOn) { res.nested = true; res.ribbon = input.ribbon; }
    var error = _composedValidate(res, pairsArg, binW, binH, gap);
    if (error) throw new Error("Composed 배치 검증 실패: " + error);
    res.sig = _composedLayoutSig(res);
    return res;
  }

  // ══ 자리 직접 넘기기 (2026-12-03, 마스터 보드 P0) ═══════════════════════════════
  // 주문 보드가 스티커마다 자리·크기를 넘기면 엔진(_packComposed)을 다시 돌리지 않고 그 자리에 그린다 — 미리보기에서
  // 손으로 옮긴 판도 같은 길로 온다. 보드에서 스위치를 켰을 때만 탄다 (끄면 예전 길 그대로).
  // 판(시트 한 장, mm — body 안쪽 좌상단 원점 · y 아래로 · 사진 박스 = 셀 = 칼선 박스 + 2×rim):
  //   { photos: [{ p (시트 안 사진 번호), inch, x, y, w, h }], decos: [{ deco, bubble, sizeMm, x, y, w, h }],
  //     name: { x, y, w, h } | null, name2: 〃 }

  function _composedManualMm(pt) {
    return Math.round(pt / MM_TO_PT * 10000) / 10000;
  }

  function _composedManualBox(b) {
    return { x: _composedManualMm(b.x), y: _composedManualMm(b.y), w: _composedManualMm(b.w), h: _composedManualMm(b.h) };
  }

  // 배치 결과(res — 엔진이 만들었거나 미리보기에서 손본 것) → 넘길 판. 순서는 res 그대로 (배치 지문이 순서를 본다).
  function _composedManualSheet(res) {
    var out = { photos: [], decos: [], name: null, name2: null }, i, a, b, d;
    for (i = 0; i < res.placed.length; i++) {
      a = res.placed[i];
      b = _composedManualBox(a);
      out.photos.push({ p: a.photo, inch: a.inch, x: b.x, y: b.y, w: b.w, h: b.h });
    }
    for (i = 0; i < res.decos.length; i++) {
      a = res.decos[i];
      b = _composedManualBox(a);
      d = { deco: a.payload.deco, bubble: !!a.payload.bubble, x: b.x, y: b.y, w: b.w, h: b.h };
      if (a.payload.bubble) d.sizeMm = a.payload.sizeMm;
      out.decos.push(d);
    }
    if (res.nameBox) out.name = _composedManualBox(res.nameBox);
    if (res.name2Box) out.name2 = _composedManualBox(res.name2Box);
    return out;
  }

  // 받은 박스(mm) → pt 박스. 값이 이상하면 null.
  function _composedManualPt(b) {
    if (!b || typeof b.x !== "number" || typeof b.y !== "number" || typeof b.w !== "number" || typeof b.h !== "number") return null;
    if (!isFinite(b.x + b.y + b.w + b.h) || !(b.w > 0) || !(b.h > 0)) return null;
    return { x: b.x * MM_TO_PT, y: b.y * MM_TO_PT, w: b.w * MM_TO_PT, h: b.h * MM_TO_PT };
  }

  // ── 칼선 윤곽 (순수 계산 — 주문 보드와 Illustrator 가 같이 쓴다) ──────────────
  // 경로 한 조각 { closed, pts: [[ax, ay, lx, ly, rx, ry, …], …] } (.evcut 의 S= 줄과 같은 모양) → 직선으로 편 점 [x, y, x, y, …].
  // 마디 i → i+1 = 베지어 (anchor i, rightDirection i, leftDirection i+1, anchor i+1). 값이 이상하면 null.
  function _composedFlatSub(sub, steps) {
    var pts = sub ? sub.pts : null, out = [], n, i, k, a, b, t, mt, c0, c1, c2, c3, curve;
    if (!pts || !(pts.length >= 3) || sub.closed === false) return null;
    n = pts.length;
    for (i = 0; i < n; i++) {
      a = pts[i];
      b = pts[(i + 1) % n];
      if (!a || !b || !(a.length >= 6) || !(b.length >= 6)) return null;
      for (k = 0; k < 6; k++) if (!isFinite(a[k])) return null;
      out.push(a[0], a[1]);
      curve = (a[4] !== a[0] || a[5] !== a[1] || b[2] !== b[0] || b[3] !== b[1]);
      if (!curve) continue;
      for (k = 1; k < steps; k++) {
        t = k / steps;
        mt = 1 - t;
        c0 = mt * mt * mt; c1 = 3 * mt * mt * t; c2 = 3 * mt * t * t; c3 = t * t * t;
        out.push(c0 * a[0] + c1 * a[4] + c2 * b[2] + c3 * b[0], c0 * a[1] + c1 * a[5] + c2 * b[3] + c3 * b[1]);
      }
    }
    return out;
  }

  // 닫힌 다각형 q ([[x, y], …], q[0] 이 맨 왼쪽 점) 를 허용 오차 tol 안에서 줄인다 (Douglas–Peucker, 재귀 없이).
  function _composedSimplifyRing(q, tol) {
    var n = q.length, keep = [], stack = [], out = [], i, far = 0, fd = -1, d, lo, hi, ax, ay, bx, by, dx, dy, len2, t, px, py, tol2 = tol * tol;
    if (n < 4) return q;
    for (i = 0; i < n; i++) {
      keep.push(false);
      d = (q[i][0] - q[0][0]) * (q[i][0] - q[0][0]) + (q[i][1] - q[0][1]) * (q[i][1] - q[0][1]);
      if (d > fd) { fd = d; far = i; }
    }
    keep[0] = true;
    keep[far] = true;
    // 두 사슬: 0 → far, far → n (= 0 으로 돌아옴). 번호 n 은 점 0 을 뜻한다.
    stack.push([0, far], [far, n]);
    while (stack.length > 0) {
      lo = stack[stack.length - 1][0];
      hi = stack[stack.length - 1][1];
      stack.length = stack.length - 1;
      if (hi - lo < 2) continue;
      ax = q[lo][0]; ay = q[lo][1];
      bx = q[hi % n][0]; by = q[hi % n][1];
      dx = bx - ax; dy = by - ay;
      len2 = dx * dx + dy * dy;
      far = -1;
      fd = tol2;
      for (i = lo + 1; i < hi; i++) {
        t = len2 > 0 ? ((q[i][0] - ax) * dx + (q[i][1] - ay) * dy) / len2 : 0;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        px = q[i][0] - (ax + t * dx);
        py = q[i][1] - (ay + t * dy);
        d = px * px + py * py;
        if (d > fd) { fd = d; far = i; }
      }
      if (far < 0) continue;
      keep[far] = true;
      stack.push([lo, far], [far, hi]);
    }
    for (i = 0; i < n; i++) if (keep[i]) out.push(q[i]);
    return out;
  }

  // 칼선 경로 조각들 → 가장 큰 닫힌 조각의 윤곽 [[u, v], …] — 칼선 박스 왼쪽 위 (0, 0) ~ 오른쪽 아래 (1, 1), v 는 아래로.
  // 입력 좌표는 Illustrator 그대로 (y 위로). 구멍·작은 조각은 버린다 (간격은 바깥 윤곽만 본다). 못 만들면 null.
  function _composedOutline(subs) {
    var best = null, bestArea = 0, s, i, n, flat, area, x0, y0, x1, y1, w, h, q, start, out;
    if (!subs || !(subs.length > 0)) return null;
    for (s = 0; s < subs.length; s++) {
      flat = _composedFlatSub(subs[s], COMPOSED_OUTLINE_STEPS);
      if (!flat || flat.length < 6) continue;
      n = flat.length / 2;
      area = 0;
      for (i = 0; i < n; i++) area += flat[2 * i] * flat[2 * ((i + 1) % n) + 1] - flat[2 * ((i + 1) % n)] * flat[2 * i + 1];
      area = Math.abs(area) / 2;
      if (area > bestArea) { bestArea = area; best = flat; }
    }
    if (!best) return null;
    n = best.length / 2;
    x0 = Infinity; y0 = Infinity; x1 = -Infinity; y1 = -Infinity;
    start = 0;
    for (i = 0; i < n; i++) {
      if (best[2 * i] < x0) { x0 = best[2 * i]; start = i; }
      if (best[2 * i] > x1) x1 = best[2 * i];
      if (best[2 * i + 1] < y0) y0 = best[2 * i + 1];
      if (best[2 * i + 1] > y1) y1 = best[2 * i + 1];
    }
    w = x1 - x0;
    h = y1 - y0;
    if (!(w > 0) || !(h > 0) || !isFinite(w + h)) return null;
    q = [];
    for (i = 0; i < n; i++) {
      s = (start + i) % n;
      q.push([(best[2 * s] - x0) / w, (y1 - best[2 * s + 1]) / h]);
    }
    out = _composedSimplifyRing(q, COMPOSED_OUTLINE_TOL);
    return out.length >= 3 ? out : null;
  }

  // 실루엣 마스크 → 어림 윤곽 (주문 보드 — 칼선 캐시가 아직 없는 사진). data[i·stride + offset] > COMPOSED_EST_ALPHA 인 픽셀 중
  // 가장 큰 덩어리(4방향 연결 — Illustrator 가 가장 큰 칼선 조각을 쓰는 것과 같은 뜻)의 바깥 둘레를 픽셀 모서리로 따라간다.
  // 픽셀 모서리라 실제 경계보다 반 픽셀쯤 바깥이다 (보수적). 반환 { outline: [[u, v], …] (그 덩어리 박스 0~1), relL, relT, relW, relH } | null.
  // 알파 > 24 = Illustrator 트레이스(흰 바탕 합성 · 문턱 230)가 검게 보는 픽셀과 같다.
  function _composedMaskOutline(data, w, h, stride, offset) {
    var n = w * h, lab, best = -1, bestN = 0, i, k, x, y, cur, cnt, stack, q, x0, y0, x1, y1;
    if (!(w > 0) || !(h > 0)) return null;
    lab = (typeof Int32Array !== "undefined") ? new Int32Array(n) : [];
    for (i = 0; i < n; i++) lab[i] = data[i * stride + offset] > COMPOSED_EST_ALPHA ? 0 : -1;
    for (i = 0; i < n; i++) {
      if (lab[i] !== 0) continue;
      cur = i + 1;
      cnt = 0;
      stack = [i];
      lab[i] = cur;
      while (stack.length) {
        q = stack.pop();
        cnt++;
        x = q % w;
        y = (q - x) / w;
        if (x > 0 && lab[q - 1] === 0) { lab[q - 1] = cur; stack.push(q - 1); }
        if (x < w - 1 && lab[q + 1] === 0) { lab[q + 1] = cur; stack.push(q + 1); }
        if (y > 0 && lab[q - w] === 0) { lab[q - w] = cur; stack.push(q - w); }
        if (y < h - 1 && lab[q + w] === 0) { lab[q + w] = cur; stack.push(q + w); }
      }
      if (cnt > bestN) { bestN = cnt; best = cur; }
    }
    if (best < 0) return null;
    // 둘레 = 덩어리 픽셀의 바깥 변 (안쪽이 오른쪽에 오게 — 화면 좌표, 시계 방향). 모서리 번호 = cy·(w+1) + cx, 방향 0 +x · 1 +y · 2 −x · 3 −y.
    var W1 = w + 1, outA = {}, outB = {}, used = {}, dx = [1, 0, -1, 0], dy = [0, 1, 0, -1];
    function inside(px, py) { return px >= 0 && py >= 0 && px < w && py < h && lab[py * w + px] === best; }
    function addEdge(cx, cy, d) {
      var key = cy * W1 + cx;
      if (outA[key] === undefined) outA[key] = d; else outB[key] = d;
    }
    x0 = w; y0 = h; x1 = -1; y1 = -1;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        if (lab[y * w + x] !== best) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (!inside(x, y - 1)) addEdge(x, y, 0);
        if (!inside(x + 1, y)) addEdge(x + 1, y, 1);
        if (!inside(x, y + 1)) addEdge(x + 1, y + 1, 2);
        if (!inside(x - 1, y)) addEdge(x, y + 1, 3);
      }
    }
    // 고리를 다 따라가 넓이가 가장 큰 것(바깥 둘레)만. 모서리에서 갈 길이 둘이면 오른쪽 → 곧장 → 왼쪽 순 (대각선으로 닿은 픽셀을 가른다).
    var bestLoop = null, bestArea = 0, key, sx, sy, sd, cx, cy, d, loop, area, nd, t, cand, guard;
    for (key in outA) {
      if (!outA.hasOwnProperty(key)) continue;
      for (t = 0; t < 2; t++) {
        sd = t === 0 ? outA[key] : outB[key];
        if (sd === undefined || used[key + "_" + sd]) continue;
        sx = key % W1;
        sy = (key - sx) / W1;
        cx = sx; cy = sy; d = sd; loop = []; area = 0;
        for (guard = 0; guard < 4 * n + 8; guard++) {
          used[(cy * W1 + cx) + "_" + d] = true;
          loop.push([cx, cy, d]);
          area += cx * (cy + dy[d]) - (cx + dx[d]) * cy;
          cx += dx[d];
          cy += dy[d];
          k = cy * W1 + cx;
          nd = -1;
          cand = [(d + 1) % 4, d, (d + 3) % 4];
          for (i = 0; i < 3 && nd < 0; i++) {
            if ((outA[k] === cand[i] || outB[k] === cand[i]) && !used[k + "_" + cand[i]]) nd = cand[i];
          }
          if (nd < 0) break;
          d = nd;
        }
        if (Math.abs(area) > bestArea) { bestArea = Math.abs(area); bestLoop = loop; }
      }
    }
    if (!bestLoop || bestLoop.length < 4) return null;
    // 방향이 바뀌는 모서리만 남기고 덩어리 박스로 정규화 → 단순화
    var bw = x1 + 1 - x0, bh = y1 + 1 - y0, pts = [], m = bestLoop.length, start = 0, p;
    for (i = 0; i < m; i++) {
      p = bestLoop[i];
      if (p[2] !== bestLoop[(i + m - 1) % m][2]) pts.push([(p[0] - x0) / bw, (p[1] - y0) / bh]);
    }
    for (i = 1; i < pts.length; i++) if (pts[i][0] < pts[start][0]) start = i;
    q = [];
    for (i = 0; i < pts.length; i++) q.push(pts[(start + i) % pts.length]);
    q = _composedSimplifyRing(q, Math.max(COMPOSED_EST_TOL_PX / Math.max(bw, bh), COMPOSED_OUTLINE_TOL));
    if (q.length < 3) return null;
    return { outline: q, relL: x0 / w, relT: y0 / h, relW: bw / w, relH: bh / h };
  }

  // 간격을 잴 도형 { pts: [[x, y], …], x0, y0, x1, y1 } — 윤곽([[u, v], …])을 박스 (x, y, w, h) 에 얹은 것.
  function _composedShapeAt(outline, x, y, w, h) {
    var pts = [], i, px, py, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (i = 0; i < outline.length; i++) {
      px = x + outline[i][0] * w;
      py = y + outline[i][1] * h;
      pts.push([px, py]);
      if (px < x0) x0 = px;
      if (px > x1) x1 = px;
      if (py < y0) y0 = py;
      if (py > y1) y1 = py;
    }
    return { pts: pts, x0: x0, y0: y0, x1: x1, y1: y1 };
  }
  function _composedRectShape(x, y, w, h) {
    return { pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], x0: x, y0: y, x1: x + w, y1: y + h };
  }

  // 점이 다각형 안인가 (짝·홀 규칙).
  function _composedPointIn(pts, x, y) {
    var inside = false, n = pts.length, i, j, xi, yi, xj, yj;
    for (i = 0, j = n - 1; i < n; j = i++) {
      xi = pts[i][0]; yi = pts[i][1];
      xj = pts[j][0]; yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  // 점 (px, py) ↔ 선분 (ax, ay)-(bx, by) 거리의 제곱.
  function _composedPointSeg2(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy, t = len2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
    if (t < 0) t = 0; else if (t > 1) t = 1;
    dx = px - (ax + t * dx);
    dy = py - (ay + t * dy);
    return dx * dx + dy * dy;
  }

  // 선분 ↔ 선분 거리의 제곱 (만나면 0).
  function _composedSegSeg2(ax, ay, bx, by, cx, cy, dx, dy) {
    var d1 = (dx - cx) * (ay - cy) - (dy - cy) * (ax - cx), d2 = (dx - cx) * (by - cy) - (dy - cy) * (bx - cx);
    var d3 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax), d4 = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax);
    if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return 0;
    return Math.min(_composedPointSeg2(ax, ay, cx, cy, dx, dy), _composedPointSeg2(bx, by, cx, cy, dx, dy),
                    _composedPointSeg2(cx, cy, ax, ay, bx, by), _composedPointSeg2(dx, dy, ax, ay, bx, by));
  }

  // 한 도형의 변 가운데 상대 도형 상자에서 need 안에 드는 것만 — [ax, ay, bx, by, …].
  function _composedNearSegs(S, T, need) {
    var out = [], n = S.pts.length, i, p, q;
    for (i = 0; i < n; i++) {
      p = S.pts[i];
      q = S.pts[(i + 1) % n];
      if ((p[0] > q[0] ? p[0] : q[0]) < T.x0 - need || (p[0] < q[0] ? p[0] : q[0]) > T.x1 + need ||
          (p[1] > q[1] ? p[1] : q[1]) < T.y0 - need || (p[1] < q[1] ? p[1] : q[1]) > T.y1 + need) continue;
      out.push(p[0], p[1], q[0], q[1]);
    }
    return out;
  }

  // 두 도형이 need 보다 가까운가 — 변끼리 need 안이거나, 만나거나, 한쪽이 다른 쪽 안에 통째로 들어 있으면 true.
  function _composedShapesNear(A, B, need) {
    if (A.x0 - B.x1 >= need || B.x0 - A.x1 >= need || A.y0 - B.y1 >= need || B.y0 - A.y1 >= need) return false;
    var sa = _composedNearSegs(A, B, need), sb = _composedNearSegs(B, A, need), need2 = need > 0 ? need * need : 0, i, j, d, ax, ay, bx, by, lox, hix, loy, hiy;
    for (i = 0; i < sa.length; i += 4) {
      ax = sa[i]; ay = sa[i + 1]; bx = sa[i + 2]; by = sa[i + 3];
      lox = (ax < bx ? ax : bx) - need; hix = (ax > bx ? ax : bx) + need;
      loy = (ay < by ? ay : by) - need; hiy = (ay > by ? ay : by) + need;
      for (j = 0; j < sb.length; j += 4) {
        if ((sb[j] > sb[j + 2] ? sb[j] : sb[j + 2]) < lox || (sb[j] < sb[j + 2] ? sb[j] : sb[j + 2]) > hix ||
            (sb[j + 1] > sb[j + 3] ? sb[j + 1] : sb[j + 3]) < loy || (sb[j + 1] < sb[j + 3] ? sb[j + 1] : sb[j + 3]) > hiy) continue;
        d = _composedSegSeg2(ax, ay, bx, by, sb[j], sb[j + 1], sb[j + 2], sb[j + 3]);
        if (d < need2 || d === 0) return true;
      }
    }
    return _composedPointIn(A.pts, B.pts[0][0], B.pts[0][1]) || _composedPointIn(B.pts, A.pts[0][0], A.pts[0][1]);
  }

  // 받은 판의 사진 조각 → 간격을 잴 도형들 { shapes, rim } — 칼선 윤곽(+ 리본 판). 윤곽이 없는 사진이면 null (박스로 본다).
  // 칼선 박스 = 셀에서 흰 테두리(rim)를 뺀 안쪽 (_placeComposedSticker 와 같다). 리본을 두르는 스티커는 칼선이 윤곽 ∪ 흰 판이다.
  function _composedManualShapes(res, a) {
    var ol = (a && a.payload) ? a.payload.outline : null, rim = (res.rimPt > 0) ? res.rimPt : 0, shapes, aw, ah, rb, pad;
    if (!ol || !(ol.length >= 3)) return null;
    aw = a.w - 2 * rim;
    ah = a.h - 2 * rim;
    if (!(aw > 0) || !(ah > 0)) return null;
    shapes = [_composedShapeAt(ol, a.x + rim, a.y + rim, aw, ah)];
    rb = res.ribbon ? _composedRibbonBox(res.ribbon, aw, ah, a.inch, COMPOSED_RIBBON_EDGE_MM * MM_TO_PT) : null;
    if (rb) shapes.push(_composedRectShape(a.x + rim + rb.plate.x, a.y + rim + rb.plate.y, rb.plate.w, rb.plate.h));
    // 실루엣으로 어림한 윤곽(칼선 캐시 없는 사진)은 실제 칼선이 조금 더 나올 수 있어 그만큼 더 띄운다 (COMPOSED_EST_PAD_REL).
    pad = (a.payload.outlinePad > 0 && a.payload.outlinePad < 0.2) ? a.payload.outlinePad * Math.max(aw, ah) : 0;
    return { shapes: shapes, rim: rim, pad: pad };
  }

  // 박스 두 개(_composedManualBoxes)가 너무 가까운가. 박스끼리 간격이 남으면 통과. 모자라면 윤곽이 있는 쪽은 윤곽으로 다시 잰다:
  // 윤곽 ↔ 윤곽 = 간격 + 양쪽 흰 테두리, 윤곽 ↔ 박스(이름·데코·윤곽 없는 사진) = 간격 + 그 사진의 흰 테두리. safety = 보드 쪽 여유.
  function _composedManualClose(ba, bb, gap, safety) {
    var eps = 0.001 * MM_TO_PT, i, j, sa, sb, need;
    if (ba.x + ba.w + gap <= bb.x + eps || bb.x + bb.w + gap <= ba.x + eps) return false;
    if (ba.y + ba.h + gap <= bb.y + eps || bb.y + bb.h + gap <= ba.y + eps) return false;
    if (!ba.shapes && !bb.shapes) return true;
    sa = ba.shapes ? ba.shapes : [_composedRectShape(ba.x, ba.y, ba.w, ba.h)];
    sb = bb.shapes ? bb.shapes : [_composedRectShape(bb.x, bb.y, bb.w, bb.h)];
    need = gap + (ba.shapes ? ba.rim : 0) + (bb.shapes ? bb.rim : 0) + (safety > 0 ? safety : 0) - eps;
    for (i = 0; i < sa.length; i++) for (j = 0; j < sb.length; j++) if (_composedShapesNear(sa[i], sb[j], need)) return true;
    return false;
  }

  function _composedManualHas(list, name) {
    for (var i = 0; list && i < list.length; i++) if (list[i] === name) return true;
    return false;
  }

  // 받은 판 → _packComposed 와 같은 모양의 결과 (그리기·출력 검사·완료 창이 그대로 쓴다). 엔진 규칙 중 **자리와 무관한 것만**
  // 다시 본다: 사다리 인치 · 셀 = 실제 칼선 비율로 잰 크기 · 데코는 그 이름 스타일의 모양·크기 · 이름 크기 · 시트 안 · 간격.
  // 장수 계획·종류별 크기 범위는 보지 않는다 (손으로 고친 판이라 계획이 없다).
  // 셀 크기가 실제 칼선과 COMPOSED_MANUAL_SIZE_TOL_MM 안에서 다르면(칼선 캐시 없이 실루엣으로 어림한 미리보기) 받은 셀을
  // 그대로 쓰고 칼선을 그 안에 맞춘다 (res.approx). 더 다르면 가운데는 그대로 두고 실제 크기로 (res.resized — 간격 검사는 그대로).
  // extras = _composedPackExtras 결과 (hero · name2 · rimPt · nameStyle · decoPad · layout).
  // lenient = 주문 보드의 손 편집 화면용 — 간격·시트 밖 위반이 있어도 던지지 않고 res.issues 에 담아 돌려준다
  // (화면이 빨갛게 표시하고 만들기를 막는다). Illustrator 는 lenient 없이 부른다 = 위반이면 만들지 않는다.
  function _composedManualRes(sheet, pairsArg, mainIndex, binW, binH, gap, extras, lenient) {
    if (!pairsArg || pairsArg.length < 1 || pairsArg.length > COMPOSED_PER_SHEET) {
      throw new Error("Composed 시트 한 장의 사진은 1~" + COMPOSED_PER_SHEET + "장입니다 (지금 " + (pairsArg ? pairsArg.length : 0) + "장).");
    }
    if (!(mainIndex >= 0) || mainIndex >= pairsArg.length) throw new Error("메인 사진 index 가 범위를 벗어났습니다: " + mainIndex);
    if (!(binW > 0) || !(binH > 0) || !(gap >= 0) || !isFinite(binW + binH + gap)) throw new Error("유효하지 않은 시트 영역 또는 간격");
    if (!sheet || !(sheet.photos instanceof Array) || sheet.photos.length < 1) throw new Error("넘겨받은 자리에 사진이 없습니다");
    if (sheet.photos.length > COMPOSED_MANUAL_PHOTOS_MAX) throw new Error("넘겨받은 사진 스티커가 너무 많습니다: " + sheet.photos.length + "장");
    if (!extras) extras = {};
    var nameStyle = _nameStyle(extras.nameStyle);
    if (!nameStyle) throw new Error("알 수 없는 이름 스타일: " + extras.nameStyle);
    var layout = _composedLayoutSpec(extras.layout);
    if (!layout) throw new Error("배치 선택 값이 이상합니다 (스타일·이름 위치·좌우 바꿈·섞기 번호)");
    var start = new Date().getTime(), rimPt = (extras.rimPt > 0) ? extras.rimPt : 0, rimMm = rimPt / MM_TO_PT;
    var tol = COMPOSED_MANUAL_SIZE_TOL_MM * MM_TO_PT, eps = 0.01 * MM_TO_PT;
    var placed = [], decos = [], counts = [], types = [], ranges = [], gradeCounts = [], evList = [], resized = [];
    var area = 0, approx = 0, bubbleCount = 0, i, g, k, e, box, pair, aspect, grade, cell, cw, ch, dw, dh, fitTol, ok;
    for (i = 0; i < pairsArg.length; i++) {
      counts.push(0);
      types.push(pairsArg[i].shotType || COMPOSED_TYPE_NONE);
      ranges.push(null);
    }
    for (g = 0; g < COMPOSED_GRADES_IN.length; g++) gradeCounts.push(0);
    for (i = 0; i < sheet.photos.length; i++) {
      e = sheet.photos[i];
      if (!e || typeof e.p !== "number" || e.p !== Math.floor(e.p) || e.p < 0 || e.p >= pairsArg.length) {
        throw new Error("넘겨받은 자리 " + (i + 1) + "번째: 사진 번호가 이상합니다");
      }
      pair = pairsArg[e.p];
      if (e.rot !== undefined && e.rot !== null && e.rot !== 0) throw new Error("기울인 자리는 아직 그리지 못합니다: " + pair.base);
      grade = -1;
      for (g = 0; g < COMPOSED_GRADES_IN.length; g++) if (COMPOSED_GRADES_IN[g] === e.inch) grade = g;
      if (grade < 0) throw new Error("사다리에 없는 인치: " + pair.base + " " + e.inch);
      box = _composedManualPt(e);
      if (!box) throw new Error("자리 값이 이상합니다: " + pair.base);
      aspect = pair.cutAspect > 0 ? pair.cutAspect : pair.aspect;
      if (!(aspect > 0) || !isFinite(aspect)) throw new Error("사진 비율을 알 수 없습니다: " + pair.base);
      cell = _composedCell(aspect, e.inch, rimMm);
      cw = cell.w * MM_TO_PT;
      ch = cell.h * MM_TO_PT;
      dw = Math.abs(cw - box.w);
      dh = Math.abs(ch - box.h);
      fitTol = 0;
      if (dw > tol || dh > tol) {
        box = { x: box.x + (box.w - cw) / 2, y: box.y + (box.h - ch) / 2, w: cw, h: ch };
        resized.push(pair.base + " " + e.inch + "\"");
      } else if (dw > eps || dh > eps) {
        approx++;
        fitTol = dw + dh;
      }
      if (!(box.w > 2 * rimPt) || !(box.h > 2 * rimPt)) throw new Error("칼선 여백이 자리보다 큽니다: " + pair.base);
      placed.push({ x: box.x, y: box.y, w: box.w, h: box.h, payload: pair, photo: e.p, grade: grade, inch: e.inch,
                    artW: box.w - 2 * rimPt, artH: box.h - 2 * rimPt, extra: false, rotated: false, fitTol: fitTol });
      counts[e.p]++;
      gradeCounts[grade]++;
      area += box.w * box.h;
      evList.push({ kind: "photo", photo: e.p, extra: false, x: box.x / MM_TO_PT, y: box.y / MM_TO_PT, w: box.w / MM_TO_PT,
                    h: box.h / MM_TO_PT, artW: (box.w - 2 * rimPt) / MM_TO_PT, artH: (box.h - 2 * rimPt) / MM_TO_PT });
    }
    // 데코 — 그 이름 스타일 라이브러리에 있는 모양만, 박스 크기는 스타일 표 그대로 (다른 크기는 그리기가 비율을 못 맞춘다).
    var hasHero = !!(extras.hero && extras.hero.w > 0 && extras.hero.h > 0);
    var sheetDecos = (sheet.decos instanceof Array) ? sheet.decos : [];
    if (sheetDecos.length > COMPOSED_MANUAL_DECOS_MAX) throw new Error("넘겨받은 데코가 너무 많습니다: " + sheetDecos.length + "개");
    if (sheetDecos.length > 0 && !hasHero) throw new Error("스티커 이름이 없는 시트에는 데코를 넣지 않습니다");
    var decoPad = (hasHero && extras.decoPad > 0) ? extras.decoPad : 0, padMm = decoPad / MM_TO_PT;
    var sizes = _composedDecoSizes(nameStyle, padMm), asp, isBubble;
    for (i = 0; i < sheetDecos.length; i++) {
      e = sheetDecos[i];
      box = _composedManualPt(e);
      if (!e || typeof e.deco !== "string" || !box) throw new Error("데코 자리 값이 이상합니다 (" + (i + 1) + "번째)");
      isBubble = (e.bubble === true);
      ok = false;
      if (isBubble) {
        if (!_composedManualHas(nameStyle.bubbleOrder, e.deco)) throw new Error("이름 스타일 " + nameStyle.label + " 에 없는 말풍선: " + e.deco);
        asp = nameStyle.bubbleAspect ? nameStyle.bubbleAspect[e.deco] : 0;
        if (!(asp > 0) || !isFinite(asp)) throw new Error("말풍선 '" + e.deco + "' 의 그림 비율이 표에 없습니다 (" + nameStyle.key + ")");
        for (k = 0; k < COMPOSED_BUBBLE_SIZES_MM.length; k++) if (COMPOSED_BUBBLE_SIZES_MM[k] === e.sizeMm) ok = true;
        if (!ok) throw new Error("말풍선 크기가 표에 없습니다: " + e.deco + " " + e.sizeMm);
        cw = ((asp >= 1 ? e.sizeMm : e.sizeMm * asp) + 2 * padMm) * MM_TO_PT;
        ch = ((asp >= 1 ? e.sizeMm / asp : e.sizeMm) + 2 * padMm) * MM_TO_PT;
        if (Math.abs(cw - box.w) > eps || Math.abs(ch - box.h) > eps) throw new Error("말풍선 박스 크기가 표와 다릅니다: " + e.deco);
        bubbleCount++;
        decos.push({ x: box.x, y: box.y, w: box.w, h: box.h,
                     payload: { base: "__DECO_" + (decos.length + 1) + "__", isDeco: true, bubble: true, sizeMm: e.sizeMm,
                                deco: e.deco, style: nameStyle.key, pad: decoPad } });
      } else {
        if (!_composedManualHas(nameStyle.decoOrder, e.deco)) throw new Error("이름 스타일 " + nameStyle.label + " 에 없는 데코: " + e.deco);
        for (k = 0; k < sizes.length; k++) {
          if (Math.abs(sizes[k] * MM_TO_PT - box.w) <= eps && Math.abs(sizes[k] * MM_TO_PT - box.h) <= eps) ok = true;
        }
        if (!ok) throw new Error("데코 박스 크기가 표와 다릅니다: " + e.deco);
        decos.push({ x: box.x, y: box.y, w: box.w, h: box.h,
                     payload: { base: "__DECO_" + (decos.length + 1) + "__", isDeco: true, deco: e.deco, style: nameStyle.key, pad: decoPad } });
      }
      evList.push({ kind: isBubble ? "bubble" : "deco", x: box.x / MM_TO_PT, y: box.y / MM_TO_PT, w: box.w / MM_TO_PT, h: box.h / MM_TO_PT });
    }
    // 이름 — 크기는 이름 스펙이 정한다 (양쪽이 같은 함수로 만든다). 다르면 미리보기가 다른 이름·스타일을 본 것이다.
    var nameBox = null, name2Box = null, name2 = null;
    if (sheet.name) {
      if (!hasHero) throw new Error("스티커 이름이 없는데 이름 자리가 넘어왔습니다");
      nameBox = _composedManualPt(sheet.name);
      if (!nameBox) throw new Error("이름 자리 값이 이상합니다");
      if (Math.abs(nameBox.w - extras.hero.w) > eps || Math.abs(nameBox.h - extras.hero.h) > eps) {
        throw new Error("이름 크기가 미리보기와 다릅니다 — 보드에서 미리보기를 새로 고친 뒤 다시 만드세요");
      }
      evList.push({ kind: "name", x: nameBox.x / MM_TO_PT, y: nameBox.y / MM_TO_PT, w: nameBox.w / MM_TO_PT, h: nameBox.h / MM_TO_PT });
    }
    if (hasHero && extras.name2 && extras.name2.w > 0 && extras.name2.h > 0) name2 = extras.name2;
    if (sheet.name2) {
      if (!name2) throw new Error("작은 이름이 없는 시트인데 작은 이름 자리가 넘어왔습니다");
      name2Box = _composedManualPt(sheet.name2);
      if (!name2Box) throw new Error("작은 이름 자리 값이 이상합니다");
      if (Math.abs(name2Box.w - name2.w) > eps || Math.abs(name2Box.h - name2.h) > eps) {
        throw new Error("작은 이름 크기가 미리보기와 다릅니다 — 보드에서 미리보기를 새로 고친 뒤 다시 만드세요");
      }
      evList.push({ kind: "name2", x: name2Box.x / MM_TO_PT, y: name2Box.y / MM_TO_PT, w: name2Box.w / MM_TO_PT, h: name2Box.h / MM_TO_PT });
    }
    var ev = _composedEvaluate({ placed: evList, W: binW / MM_TO_PT, H: binH / MM_TO_PT, gap: gap / MM_TO_PT });
    var res = { placed: placed, decos: decos, nameBox: nameBox, counts: counts, area: area, rimPt: rimPt,
                fill: area / (binW * binH), extras: 0, missing: [], skipped: [],
                gradeCounts: gradeCounts, types: types, windows: null, ranges: ranges, evaluation: ev, ops: 0,
                runs: 0, spreadCount: 0, layout: layout, nameStyle: nameStyle.key,
                namePad: (hasHero && extras.hero.pad > 0) ? extras.hero.pad : 0,
                decoStart: 0, bubbleStart: 0, bubbles: bubbleCount,
                name2Box: name2Box, name2Pad: (name2 && name2.pad > 0) ? name2.pad : 0,
                name2Spec: (name2 && name2.spec) ? name2.spec : null,
                name2Missing: !!(name2 && !name2Box),
                mainIndex: mainIndex, method: "manual", manual: true, resized: resized, approx: approx,
                ribbon: (extras.ribbon && _composedRibbon(extras.ribbon)) ? extras.ribbon : "",
                ms: new Date().getTime() - start };
    if (lenient) {
      res.issues = _composedManualIssues(res, binW, binH, gap);
    } else {
      var error = _composedManualValidate(res, binW, binH, gap);
      if (error) throw new Error("넘겨받은 자리 검증 실패: " + error);
    }
    res.sig = _composedLayoutSig(res);
    return res;
  }

  // 받은 판의 박스 목록 — 사진(placed 순서) → 데코 → 이름 → 작은 이름. kind·index 로 화면이 어느 조각인지 안다.
  function _composedManualBoxes(res) {
    var boxes = [], i, a;
    var sh;
    for (i = 0; i < res.placed.length; i++) {
      a = res.placed[i];
      sh = _composedManualShapes(res, a);
      boxes.push({ kind: "photo", index: i, x: a.x, y: a.y, w: a.w, h: a.h, name: a.payload.base + " " + a.inch + "\"",
                   shapes: sh ? sh.shapes : null, rim: sh ? sh.rim + sh.pad : 0 });
    }
    for (i = 0; i < res.decos.length; i++) {
      a = res.decos[i];
      boxes.push({ kind: "deco", index: i, x: a.x, y: a.y, w: a.w, h: a.h, name: "데코 " + a.payload.deco });
    }
    if (res.nameBox) boxes.push({ kind: "name", index: 0, x: res.nameBox.x, y: res.nameBox.y, w: res.nameBox.w, h: res.nameBox.h, name: "이름" });
    if (res.name2Box) boxes.push({ kind: "name2", index: 0, x: res.name2Box.x, y: res.name2Box.y, w: res.name2Box.w, h: res.name2Box.h, name: "작은 이름" });
    return boxes;
  }

  // 받은 판의 위반 전부 (_composedManualValidate 와 같은 규칙·같은 허용 오차 — 첫 위반에서 멈추지 않을 뿐).
  // [{ why: "out" | "gap", a: { kind, index, name }, b: { kind, index, name } | null }].  비어 있으면 통과.
  // 사진끼리·사진과 다른 조각은 칼선 윤곽으로 잰다 (_composedManualClose) — 여기는 주문 보드용이라 여유(COMPOSED_OUTLINE_SAFETY_MM)를 둔다.
  function _composedManualIssues(res, binW, binH, gap) {
    var eps = 0.001 * MM_TO_PT, boxes = _composedManualBoxes(res), out = [], i, j, ba, bb, safety = COMPOSED_OUTLINE_SAFETY_MM * MM_TO_PT;
    for (i = 0; i < boxes.length; i++) {
      ba = boxes[i];
      if (!isFinite(ba.x) || !isFinite(ba.y) || !(ba.w > 0) || !(ba.h > 0) ||
          ba.x < -eps || ba.y < -eps || ba.x + ba.w > binW + eps || ba.y + ba.h > binH + eps) {
        out.push({ why: "out", a: { kind: ba.kind, index: ba.index, name: ba.name }, b: null });
      }
    }
    for (i = 0; i < boxes.length; i++) {
      for (j = 0; j < i; j++) {
        ba = boxes[i];
        bb = boxes[j];
        if (_composedManualClose(ba, bb, gap, safety)) {
          out.push({ why: "gap", a: { kind: ba.kind, index: ba.index, name: ba.name }, b: { kind: bb.kind, index: bb.index, name: bb.name } });
        }
      }
    }
    return out;
  }

  // 받은 판 검사 — 시트 안 · 박스끼리 간격 (엔진 판의 _composedValidate 와 같은 간격 규칙, 계획 대조는 없다).
  // 반환 "" 또는 이유 한 줄. 주문 보드도 같은 함수로 손본 판을 본다 (간격이 모자라면 만들기를 막는다).
  function _composedManualValidate(res, binW, binH, gap) {
    var eps = 0.001 * MM_TO_PT, boxes = [], i, j, a, ba, bb, sh;
    for (i = 0; i < res.placed.length; i++) {
      a = res.placed[i];
      if (!isFinite(a.x) || !isFinite(a.y) || !(a.w > 0) || !(a.h > 0)) return "비정상 박스: " + a.payload.base;
      if (a.x < -eps || a.y < -eps || a.x + a.w > binW + eps || a.y + a.h > binH + eps) return "박스가 시트 영역을 벗어남: " + a.payload.base + " " + a.inch + "\"";
      sh = _composedManualShapes(res, a);
      boxes.push({ x: a.x, y: a.y, w: a.w, h: a.h, name: a.payload.base + " " + a.inch + "\"", shapes: sh ? sh.shapes : null, rim: sh ? sh.rim + sh.pad : 0 });
    }
    for (i = 0; i < res.decos.length; i++) {
      a = res.decos[i];
      if (a.x < -eps || a.y < -eps || a.x + a.w > binW + eps || a.y + a.h > binH + eps) return "데코가 시트 영역을 벗어남: " + a.payload.deco;
      boxes.push({ x: a.x, y: a.y, w: a.w, h: a.h, name: "데코 " + a.payload.deco });
    }
    if (res.nameBox) {
      a = res.nameBox;
      if (a.x < -eps || a.y < -eps || a.x + a.w > binW + eps || a.y + a.h > binH + eps) return "이름이 시트 영역을 벗어남";
      boxes.push({ x: a.x, y: a.y, w: a.w, h: a.h, name: "이름" });
    }
    if (res.name2Box) {
      a = res.name2Box;
      if (a.x < -eps || a.y < -eps || a.x + a.w > binW + eps || a.y + a.h > binH + eps) return "작은 이름이 시트 영역을 벗어남";
      boxes.push({ x: a.x, y: a.y, w: a.w, h: a.h, name: "작은 이름" });
    }
    for (i = 0; i < boxes.length; i++) {
      for (j = 0; j < i; j++) {
        ba = boxes[i];
        bb = boxes[j];
        if (_composedManualClose(ba, bb, gap, 0)) {
          return ((ba.shapes || bb.shapes) ? "칼선 간격 " : "박스 간격 ") + (gap / MM_TO_PT) + "mm 미만: " + ba.name + " / " + bb.name;
        }
      }
    }
    return "";
  }

  // 받은 판들 → 시트 계획 (_composedDeal 과 같은 모양 [{ photos: [선택 index…], main: 선택 index }]).
  // manual = _composedLaunchOptions 가 정리한 [{ pairs, main (시트 안 번호), sheet }].
  function _composedManualPlan(manual, layoutPairs) {
    var plan = [], s, i, j, idx, photos;
    for (s = 0; s < manual.length; s++) {
      photos = [];
      for (i = 0; i < manual[s].pairs.length; i++) {
        idx = -1;
        for (j = 0; j < layoutPairs.length; j++) if (layoutPairs[j] === manual[s].pairs[i]) idx = j;
        if (idx < 0) throw new Error("넘겨받은 시트 " + (s + 1) + " 의 사진이 고른 사진 안에 없습니다");
        photos.push(idx);
      }
      plan.push({ photos: photos, main: photos[manual[s].main] });
    }
    return plan;
  }

  function _rangeAreaLabel(range) {
    var sizes = RANGE_SIZES_MM[range], parts = [];
    for (var i = 0; i < sizes.length; i++) parts.push(_inchStr(sizes[i]) + "²");
    return parts.join("·") + " (정사각 환산 · 최장변 " + _inchStr(RANGE_LONG_CAP_MM[range]) + ")";
  }

  // "56.6*/41.1/31.3/31.3mm · *=이름 합성 행"
  function _rangeRowSummary(rows) {
    var parts = [], hasMid = false;
    for (var i = 0; i < rows.length; i++) {
      parts.push((Math.round(rows[i].h / MM_TO_PT * 10) / 10) + (rows[i].mid ? "*" : ""));
      if (rows[i].mid) hasMid = true;
    }
    return parts.join("/") + "mm" + (hasMid ? " · *=이름 합성 행" : "");
  }

  // "1in × 12 / 1.25in × 8 / …"
  function _rangeSizeSummary(placed) {
    var sizes = [], counts = {};
    for (var i = 0; i < placed.length; i++) {
      var mm = placed[i].sizeMm;
      if (!counts[mm]) { sizes.push(mm); counts[mm] = 0; }
      counts[mm]++;
    }
    sizes.sort(function (a, b) { return a - b; });
    var parts = [];
    for (var s = 0; s < sizes.length; s++) parts.push(_inchStr(sizes[s]) + " × " + counts[sizes[s]]);
    return parts.join(" / ");
  }

  // "base(1in) × 6 / …" — 사진별 수량과 배정 크기
  function _rangePhotoSummary(placed) {
    var order = [], counts = {}, sizeOf = {};
    for (var i = 0; i < placed.length; i++) {
      var key = "$" + placed[i].payload.base;
      if (!counts[key]) { order.push(placed[i].payload.base); counts[key] = 0; sizeOf[key] = {}; }
      counts[key]++;
      sizeOf[key]["$" + placed[i].sizeMm] = placed[i].sizeMm;
    }
    var parts = [];
    for (var o = 0; o < order.length; o++) {
      var k = "$" + order[o];
      var mmList = [];
      for (var sk in sizeOf[k]) if (sizeOf[k].hasOwnProperty(sk)) mmList.push(sizeOf[k][sk]);
      mmList.sort(function (a, b) { return a - b; });
      var inch = [];
      for (var m = 0; m < mmList.length; m++) inch.push(_inchStr(mmList[m]));
      parts.push(order[o] + " (" + inch.join("·") + ") × " + counts[k]);
    }
    return parts.join(" / ");
  }

  // ═════════════════════════════════════════════════════════
  //  시트 생성 — mixed.jsx _produceSheet 의 사진 경로만 (이름 스티커·Package 분기 없음)
  // ═════════════════════════════════════════════════════════

  function _produceRangeSheet(ctx, sheetPairs, options, sIdx, sheetTotal, gapPt, cutMarginPt, inputFolder, stamp) {
    var doc = ctx.doc;

    // 시트 캐시 무효화 — 문서에 속한 PageItem 참조라 시트마다 비운다 (mixed.jsx 와 같은 이유).
    for (var cc = 0; cc < sheetPairs.length; cc++) {
      sheetPairs[cc].cachedCutline = null;
      sheetPairs[cc].cutInfo = null;
      sheetPairs[cc].cachedArtGroup = null;
      sheetPairs[cc].cachedSymbol = null;
      sheetPairs[cc].symbolError = null;
      sheetPairs[cc].cutCacheHit = false;
    }

    // 배치는 Adobe API 를 만지기 전에 끝낸다 — 실패하면 문서에 아무것도 남지 않는다.
    // 스티커 이름이 있으면 큰 레터 이름(16mm, 폭 상한 안으로 유닛 축소) 스펙을 엔진에 준다 —
    // 엔진(v3)이 이름 위치·양옆 세로 셀·데코 자리까지 한 번에 짠다. 이름이 없으면 데코도 없다 (mixed 규약).
    var nameSkipped = "", heroSpec = null;
    if (options.stickerName) {
      var ns = _rangeNameSpec(options.stickerName, ctx.binW, gapPt);
      if (ns && ns.skipped) nameSkipped = ns.skipped;
      else if (ns) heroSpec = _rangeHeroSpec(options.stickerName, Math.min(RANGE_HERO_MAX_W_MM, ctx.binW / MM_TO_PT - 2 * RANGE_MARGIN_X_MM) * MM_TO_PT) || ns;
    }
    var decoWant = heroSpec ? sheetPairs.length + DECO_EXTRA : 0;
    var extras = { candidate: options.candidate ? options.candidate : 0,
                   hero: heroSpec ? { w: heroSpec.cellW, h: heroSpec.cellH } : null,
                   decoMm: RANGE_DECO_SIZE_MM[options.range], decoWant: decoWant };
    var t0 = new Date().getTime();
    var packResult = _packRange(sheetPairs, options.range, ctx.binW, ctx.binH, gapPt, extras);
    var packMs = new Date().getTime() - t0;
    var band = packResult.band, decoPlaced = packResult.decos;
    var decoInfo = heroSpec ? { designs: sheetPairs.length, want: decoWant, placed: decoPlaced.length,
                                shortfall: decoWant - decoPlaced.length, sizeMm: RANGE_DECO_SIZE_MM[options.range] } : null;
    ctx.drawn = true;

    var printLayer = doc.layers.add();
    printLayer.name = "PrintData";
    var kissLayer = doc.layers.add();
    kissLayer.name = "KissCut";
    var cutSpot = _ensureCutContour(doc);

    var uniquePairs = _uniquePairsFromPlaced(packResult.placed);
    var drawnDesigns = 0;
    var failedBases = {};
    var drawnBases = {};
    var failedItems = [];
    var skippedPlacements = 0;
    var cutFixups = [];
    var cutFixCount = 0;
    var decoDrawn = 0;
    var nameInfo = null;
    var prevInteraction = app.userInteractionLevel;
    app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
    try {
      var traceFailures = _buildCutlineCache(doc, uniquePairs, cutSpot);
      for (var tf = 0; tf < traceFailures.length; tf++) {
        failedItems.push(traceFailures[tf]);
        failedBases[traceFailures[tf].base] = true;
      }

      for (var p = 0; p < packResult.placed.length; p++) {
        var pl = packResult.placed[p];
        if (failedBases[pl.payload.base]) {
          skippedPlacements++;
          continue;
        }
        var aiX = ctx.bL + ctx.padXPt + pl.x;
        var aiY = ctx.bT - ctx.padYPt - pl.y;
        try {
          var placedRef = _placePhotoSticker(doc, pl.payload, aiX, aiY, pl.w, pl.h, cutMarginPt, printLayer, kissLayer, cutSpot, pl.rotated);
          cutFixups.push({ emb: placedRef.emb, cut: placedRef.cut, placement: pl, x: aiX, y: aiY, w: pl.w, h: pl.h });
        } catch (ePlace) {
          failedItems.push({
            base: pl.payload.base,
            error: (ePlace && ePlace.message) ? ePlace.message : String(ePlace)
          });
        }
      }

      // 데코 — 사진 파이프라인(trace/embed/심볼)을 타지 않는다. 실패는 failedItems 로 (저장 차단).
      for (var dq = 0; dq < decoPlaced.length; dq++) {
        var dpl = decoPlaced[dq];
        try {
          _drawDecoSticker(doc, dpl.payload, ctx.bL + ctx.padXPt + dpl.x, ctx.bT - ctx.padYPt - dpl.y,
                           dpl.w, dpl.h, printLayer, kissLayer, cutSpot);
          decoDrawn++;
        } catch (eDeco) {
          failedItems.push({ base: "데코 " + dpl.payload.deco, error: (eDeco && eDeco.message) ? eDeco.message : String(eDeco) });
        }
      }
      // 큰 레터 이름 — 엔진이 정한 자리 (위 가운데). 양옆 세로 셀은 사진 목록에 들어 있어 위에서 이미 놓였다.
      if (heroSpec && band) {
        try {
          nameInfo = _drawArtLetterBlock(doc, heroSpec, ctx.bL + ctx.padXPt + band.heroX, ctx.bT - ctx.padYPt - band.heroY,
                                         printLayer, kissLayer, cutSpot);
        } catch (eName) {
          failedItems.push({ base: "이름", error: (eName && eName.message) ? eName.message : String(eName) });
        }
      }

      _safeRedrawAndGC();

      // 크기와 위치를 함께 확인한다. 보정 오류를 숨기지 않고 저장 차단 사유로 남긴다.
      for (var cf = 0; cf < cutFixups.length; cf++) {
        var FX = cutFixups[cf];
        try {
          var adjustment = _rangeCutAdjustment(FX.cut.geometricBounds, FX, cutMarginPt);
          if (!adjustment) continue;
          var fmat = app.concatenateMatrix(
            app.concatenateMatrix(app.getTranslationMatrix(-adjustment.cx, -adjustment.cy), app.getScaleMatrix(100 * adjustment.scale, 100 * adjustment.scale)),
            app.getTranslationMatrix(FX.x + FX.w / 2, FX.y - FX.h / 2)
          );
          FX.emb.transform(fmat, true, true, true, true, false, Transformation.DOCUMENTORIGIN);
          FX.cut.transform(fmat, true, true, true, true, false, Transformation.DOCUMENTORIGIN);
          cutFixCount++;
        } catch (eFix) {
          failedItems.push({ base: FX.placement.payload.base, error: "칼선 보정 실패: " + ((eFix && eFix.message) ? eFix.message : String(eFix)) });
        }
      }
    } finally {
      drawnDesigns = 0;
      for (var dp = 0; dp < cutFixups.length; dp++) {
        var dpay = cutFixups[dp].placement.payload;
        if (drawnBases["$" + dpay.base]) continue;
        drawnBases["$" + dpay.base] = true;
        drawnDesigns++;
      }
      try {
        _drawProductionHeader(options, drawnDesigns, ctx.headerRightText, sIdx + 1, sheetTotal);
      } catch (eHdr) {
        failedItems.push({ base: "헤더", error: "헤더 생성 실패: " + ((eHdr && eHdr.message) ? eHdr.message : String(eHdr)) });
      }
      _cleanupTraceStash(doc);
      // 아트 라이브러리는 여기서 반드시 닫는다 — 예외가 나도 열린 채 남기지 않는다 (mixed 와 동일).
      _closeArtLibs();
      app.userInteractionLevel = prevInteraction;
    }

    try { kissLayer.move(doc, ElementPlacement.PLACEATBEGINNING); } catch (eKiss) {}
    try { printLayer.move(doc, ElementPlacement.PLACEATEND); } catch (ePrint) {}
    doc.selection = null;

    // 최종 실제 객체를 다시 읽는다. 계획이 올바르더라도 출력·보정 실패는 저장하지 않는다.
    var drawnPlacements = [];
    for (var ap = 0; ap < cutFixups.length; ap++) drawnPlacements.push(cutFixups[ap].placement);
    var outputErrors = _rangeAuditOutput(cutFixups, packResult.placed, sheetPairs, options.range, ctx, gapPt, cutMarginPt, packResult.rules);
    for (var oe = 0; oe < outputErrors.length; oe++) failedItems.push(outputErrors[oe]);

    var savedPath = "";
    var saveError = "";
    try {
      if (failedItems.length > 0) throw new Error("제작 검증 실패 " + failedItems.length + "건 — " + failedItems[0].error + " (문서를 확인하고 다시 생성하세요)");
      var outFolder = _resolveOutputFolder(inputFolder);
      var fileName = stamp + "_" + RANGE_TAGS[options.range] + "_sheet" + _pad2(sIdx + 1) + ".ai";
      var saveFile = new File(outFolder.fsName + "/" + fileName);
      _saveAi(doc, saveFile);
      savedPath = saveFile.fsName;
    } catch (eSave) {
      saveError = (eSave && eSave.message) ? eSave.message : String(eSave);
    }

    var rotatedCount = 0;
    for (var rc = 0; rc < drawnPlacements.length; rc++) {
      if (drawnPlacements[rc].rotated) rotatedCount++;
    }
    var cutCacheHits = 0;
    var symbolOk = 0;
    for (var ch = 0; ch < uniquePairs.length; ch++) {
      if (uniquePairs[ch].cutCacheHit) cutCacheHits++;
      if (uniquePairs[ch].cachedSymbol) symbolOk++;
    }

    return {
      doc: doc,
      pairs: sheetPairs,
      packResult: packResult,
      packMs: packMs,
      savedPath: savedPath,
      saveError: saveError,
      failedItems: failedItems,
      skippedPlacements: skippedPlacements,
      cutFixCount: cutFixCount,
      rotatedCount: rotatedCount,
      uniqueCount: uniquePairs.length,
      drawnDesigns: drawnDesigns,
      drawnPlacements: drawnPlacements,
      cutCacheHits: cutCacheHits,
      symbolOk: symbolOk,
      nameSpec: heroSpec,
      nameSkipped: nameSkipped,
      nameInfo: nameInfo,
      band: band,
      decoInfo: decoInfo,
      decoDrawn: decoDrawn,
      decoPlaced: decoPlaced
    };
  }

  // Illustrator bounds = [left, top, right, bottom] (y는 위로 증가). NaN·사라진 객체도 거부한다.
  function _rangeReadBounds(bounds) {
    for (var i = 0; i < 4; i++) if (!isFinite(bounds[i])) throw new Error("유효하지 않은 실제 객체 좌표");
    if (!(bounds[2] > bounds[0]) || !(bounds[1] > bounds[3])) throw new Error("실제 객체 크기가 0 이하입니다");
    return { x: bounds[0], y: -bounds[1], w: bounds[2] - bounds[0], h: bounds[1] - bounds[3] };
  }

  function _rangeInsideBox(box, cell, eps) {
    return box.x >= cell.x - eps && box.y >= cell.y - eps && box.x + box.w <= cell.x + cell.w + eps && box.y + box.h <= cell.y + cell.h + eps;
  }

  function _rangeCutCell(record, inset) {
    var cell = { x: record.x + inset, y: -record.y + inset, w: record.w - 2 * inset, h: record.h - 2 * inset };
    if (!(inset >= 0) || !isFinite(inset) || !(cell.w > 0) || !(cell.h > 0)) throw new Error("칼선 여백이 배치 박스보다 큽니다");
    return cell;
  }

  function _rangeCutAdjustment(bounds, record, inset) {
    var box = _rangeReadBounds(bounds), cell = _rangeCutCell(record, inset);
    if (_rangeInsideBox(box, cell, 0.001 * MM_TO_PT)) return null;
    return { cx: box.x + box.w / 2, cy: -(box.y + box.h / 2), scale: Math.min(1, cell.w / box.w, cell.h / box.h) };
  }

  function _rangeAuditOutput(records, planned, pairsArg, range, ctx, gap, inset, rules) {
    var errors = [], cuts = [], perPhoto = {}, perType = {}, perPhotoSize = {}, expectedTypes = {};
    var minPer = (rules && rules.minPer) ? rules.minPer : RANGE_MIN_PER_PHOTO;
    var spreadMax = (rules && rules.spreadMax) ? rules.spreadMax : RANGE_SPREAD_MAX;
    var eps = 0.001 * MM_TO_PT;
    var body = { x: ctx.bL + ctx.padXPt, y: -(ctx.bT - ctx.padYPt), w: ctx.binW, h: ctx.binH };
    for (var p = 0; p < planned.length; p++) expectedTypes[planned[p].typeIndex] = (expectedTypes[planned[p].typeIndex] || 0) + 1;
    for (var i = 0; i < records.length; i++) {
      var r = records[i], pl = r.placement, base = pl.payload.base;
      try {
        _rangeReadBounds(r.emb.geometricBounds);
        var cut = _rangeReadBounds(r.cut.geometricBounds);
        if (r.emb.hidden || r.cut.hidden) throw new Error("사진 또는 칼선이 숨겨져 있습니다");
        if (!_rangeInsideBox(cut, _rangeCutCell(r, inset), eps)) throw new Error("실제 칼선이 배정 박스를 벗어났습니다");
        if (!_rangeInsideBox(cut, body, eps)) throw new Error("실제 칼선이 시트 영역을 벗어났습니다");
        for (var j = 0; j < cuts.length; j++) {
          var other = cuts[j];
          var separation = Math.max(cut.x - other.x - other.w, other.x - cut.x - cut.w, cut.y - other.y - other.h, other.y - cut.y - cut.h);
          if (separation < gap - eps) throw new Error("실제 칼선 간격이 " + (gap / MM_TO_PT).toFixed(2) + "mm 미만입니다 (" + other.base + ")");
        }
        cut.base = base; cuts.push(cut);
        perPhoto["$" + base] = (perPhoto["$" + base] || 0) + 1;
        perType[pl.typeIndex] = (perType[pl.typeIndex] || 0) + 1;
        perPhotoSize["$" + base + "/" + pl.sizeMm] = true;
      } catch (eAudit) {
        errors.push({ base: base, error: "출력 검사: " + ((eAudit && eAudit.message) ? eAudit.message : String(eAudit)) });
      }
    }
    if (records.length !== planned.length) errors.push({ base: "시트", error: "사진+칼선 생성 " + records.length + "/" + planned.length + "개 — 배치 누락" });
    for (var d = 0; d < pairsArg.length; d++) if (!(perPhoto["$" + pairsArg[d].base] >= minPer)) {
      errors.push({ base: pairsArg[d].base, error: "검증된 사진별 수량이 최소 " + minPer + "개 미만입니다" });
    }
    for (var t in expectedTypes) if (expectedTypes.hasOwnProperty(t) && perType[t] !== expectedTypes[t]) {
      errors.push({ base: "타입 " + t, error: "사진·크기별 실제 수량이 계획과 다릅니다" });
    }
    // 사진별 크기 대조는 **계획** 기준 — v3 는 사진마다 두 등급이 원칙이지만, 한 등급이 못 들어간 계획(Large)도 그대로 대조한다.
    var plannedPhotoSize = {};
    for (var pp = 0; pp < planned.length; pp++) plannedPhotoSize["$" + planned[pp].payload.base + "/" + planned[pp].sizeMm] = planned[pp].sizeMm;
    var actualCounts = [];
    for (var ph = 0; ph < pairsArg.length; ph++) {
      actualCounts.push(perPhoto["$" + pairsArg[ph].base] || 0);
      for (var key in plannedPhotoSize) {
        if (!plannedPhotoSize.hasOwnProperty(key)) continue;
        if (key.indexOf("$" + pairsArg[ph].base + "/") === 0 && !perPhotoSize[key]) {
          errors.push({ base:pairsArg[ph].base, error:"실제 사진별 크기 누락: " + _inchStr(plannedPhotoSize[key]) });
        }
      }
    }
    if (_rangeSpread(actualCounts) > spreadMax) errors.push({base:"시트", error:"실제 사진별 개수 차이 초과"});
    return errors;
  }

  // ═════════════════════════════════════════════════════════
  //  COMPOSED — Illustrator 쪽 (배치는 위 순수 엔진, 여기는 그리기·검사만)
  // ═════════════════════════════════════════════════════════

  // 사진 배치 — **칼선 박스**를 셀에 맞춘다. 기존 _placePhotoSticker 는 캔버스 전체를 셀에 맞추기 때문에
  // 투명 여백이 있는 사진은 실제 스티커가 계획보다 작게 인쇄된다. Composed 는 크기를 칼선 비율로 정하므로
  // 여기서도 칼선 기준이어야 계획과 출력이 같아진다. 다른 모드는 기존 함수를 그대로 쓴다 (무변경).
  function _placeComposedSticker(sheetDoc, pair, x, y, cellWPt, cellHPt, cutMarginPt, printLayer, kissLayer, cutSpot) {
    try { sheetDoc.selection = null; } catch (eSel) {}
    var cutW = cellWPt - 2 * cutMarginPt, cutH = cellHPt - 2 * cutMarginPt;
    if (cutW <= 0 || cutH <= 0) throw new Error("칼선 여백이 스티커 크기보다 큽니다");
    if (!pair.cachedCutline || !pair.cutInfo) throw new Error("cutline cache 없음 (" + pair.base + ")");
    var info = pair.cutInfo;
    if (!(info.relW > 0) || !(info.relH > 0)) throw new Error("칼선 상대 크기가 비정상입니다 (" + pair.base + ")");
    var master = _ensureArtMaster(sheetDoc, pair);
    app.activeDocument = sheetDoc;
    sheetDoc.activeLayer = printLayer;
    var embG;
    if (pair.cachedSymbol) embG = printLayer.symbolItems.add(pair.cachedSymbol);
    else embG = master.duplicate(printLayer, ElementPlacement.PLACEATBEGINNING);
    try { embG.hidden = false; } catch (eShow0) {}
    var gb = embG.geometricBounds;
    var gw = gb[2] - gb[0], gh = gb[1] - gb[3];
    // 칼선 박스(= rel × 아트 박스)가 셀이 되도록 아트를 키운다 — 투명 여백은 크기를 깎지 않는다.
    var ratio = Math.min(cutW / (info.relW * gw), cutH / (info.relH * gh));
    embG.resize(ratio * 100, ratio * 100);
    gb = embG.geometricBounds;
    var psdW = gb[2] - gb[0], psdH = gb[1] - gb[3];
    // 칼선 박스의 중심을 셀 중심에 둔다 (아트 중심이 아니다 — 여백이 한쪽에 몰려 있을 수 있다).
    var ccx = x + cellWPt / 2, ccy = y - cellHPt / 2;
    embG.left = ccx - (info.relL + info.relW / 2) * psdW;
    embG.top = ccy + (info.relT + info.relH / 2) * psdH;
    var psdL = embG.left, psdT = embG.top;
    sheetDoc.activeLayer = kissLayer;
    var dup = pair.cachedCutline.duplicate(kissLayer, ElementPlacement.PLACEATBEGINNING);
    try { dup.hidden = false; } catch (eShow) {}
    var freshCutSpot = _ensureCutContour(sheetDoc);
    var targetW = info.relW * psdW, targetH = info.relH * psdH;
    var nb = dup.geometricBounds;
    var nw = nb[2] - nb[0], nh = nb[1] - nb[3];
    if (nw > 0 && nh > 0) dup.resize((targetW / nw) * 100, (targetH / nh) * 100);
    dup.left = psdL + info.relL * psdW;
    dup.top = psdT - info.relT * psdH;
    _forceCutContourStroke(dup, freshCutSpot);
    sheetDoc.selection = null;
    try { $.gc(); } catch (eGc) {}
    return { emb: embG, cut: dup };
  }

  // 리본 띠 표에서 키로 찾는다 (없으면 null).
  function _composedRibbon(key) {
    if (key === undefined || key === null || key === "") return null;
    for (var i = 0; i < COMPOSED_RIBBONS.length; i++) if (COMPOSED_RIBBONS[i].key === key) return COMPOSED_RIBBONS[i];
    return null;
  }

  // 리본 자리 (순수 계산 — 스크립트와 주문 보드 미리보기가 같이 쓴다).
  // cutW · cutH = 칼선 박스, inch = 그 스티커 등급(긴 변 인치), edge = 가장자리 여백 (cutW 와 같은 단위).
  // 반환 { art, plate } — 각각 { x, y, w, h }, 칼선 박스 왼쪽 위에서부터 (y 아래로). 안 두르는 스티커면 null.
  // 그림 = 좌우 꽉(여백만 빼고) · 아래 끝. 높이 상한을 넘으면 줄여서 가운데. 흰 판 = 그림 + 여백 (아래·좌우는 칼선 박스에 닿는다).
  function _composedRibbonBox(key, cutW, cutH, inch, edge) {
    var rb = _composedRibbon(key);
    if (!rb || !(inch >= COMPOSED_RIBBON_MIN_IN) || !(cutW > 0) || !(cutH > 0) || !(edge >= 0)) return null;
    var aw = cutW - 2 * edge, ah = aw / rb.aspect, maxH = cutH * COMPOSED_RIBBON_MAX_H;
    if (ah > maxH) { ah = maxH; aw = ah * rb.aspect; }
    if (!(aw > 0) || !(ah > 0)) return null;
    var ax = (cutW - aw) / 2, ay = cutH - edge - ah;
    return { art: { x: ax, y: ay, w: aw, h: ah }, plate: { x: ax - edge, y: ay - edge, w: aw + 2 * edge, h: ah + 2 * edge } };
  }

  // 시트에서 리본을 두를 스티커 수 (계획 단계 — 완료 창·미리보기 비교용).
  function _composedRibbonCount(key, placed) {
    var n = 0, i;
    if (!_composedRibbon(key) || !placed) return 0;
    for (i = 0; i < placed.length; i++) if (placed[i].inch >= COMPOSED_RIBBON_MIN_IN) n++;
    return n;
  }

  // 리본 띠 한 장 — 이미 놓고 맞춘 사진·칼선(record) 위에 그린다 (칼선 맞춤 ⑥ 뒤에 부를 것 — 실제 칼선 박스를 잰다).
  // 흰 판 → 리본 그림 (둘 다 사진 위) → 칼선 = 원래 칼선 ∪ 흰 판 의 바깥 윤곽 (record.cut 을 바꿔 놓는다 — 출력 검사가 새 칼선을 잰다).
  // 안 두르는 스티커(작은 등급)면 null. 반환 { art, plate }.
  function _drawRibbonBand(sheetDoc, record, key, printL, kissL, cutSpot) {
    var rb = _composedRibbon(key);
    if (!rb) throw new Error("알 수 없는 리본: " + key);
    var cb = record.cut.geometricBounds;                       // [L, T, R, B] (y 위로)
    var box = _composedRibbonBox(key, cb[2] - cb[0], cb[1] - cb[3], record.placement.inch, COMPOSED_RIBBON_EDGE_MM * MM_TO_PT);
    if (!box) return null;
    var lib = _artLibDoc(rb.lib, "리본");
    app.activeDocument = sheetDoc;
    sheetDoc.activeLayer = printL;
    var src;
    try { src = lib.groupItems.getByName(rb.group); }
    catch (eN) { throw new Error("리본 그림 '" + rb.group + "' 이 라이브러리에 없습니다 (" + rb.lib + ")"); }
    var rad = COMPOSED_RIBBON_RADIUS_MM * MM_TO_PT, white = new RGBColor();
    white.red = 255; white.green = 255; white.blue = 255;
    var plate;
    if (rad > 0) plate = printL.pathItems.roundedRectangle(cb[1] - box.plate.y, cb[0] + box.plate.x, box.plate.w, box.plate.h, rad, rad);
    else plate = printL.pathItems.rectangle(cb[1] - box.plate.y, cb[0] + box.plate.x, box.plate.w, box.plate.h);
    plate.stroked = false; plate.filled = true; plate.fillColor = white;
    plate.move(printL, ElementPlacement.PLACEATBEGINNING);     // 사진 위
    var art = src.duplicate(printL, ElementPlacement.PLACEATBEGINNING);   // 흰 판 위
    var gb = art.geometricBounds, sw = gb[2] - gb[0];
    if (!(sw > 0)) throw new Error("리본 그림 크기가 0 입니다 (" + rb.lib + ")");
    art.resize(box.art.w / sw * 100, box.art.w / sw * 100);
    gb = art.geometricBounds;                                  // resize 후 반드시 다시 읽는다
    art.translate(cb[0] + box.art.x - gb[0], cb[1] - box.art.y - gb[1]);
    var cutName = "";
    try { cutName = record.cut.name; } catch (eNm0) {}
    var u = _artOuterUnion(sheetDoc, [record.cut, plate], 0, printL);
    if (u.pieces !== 1) {
      try { u.shape.remove(); } catch (eRm) {}
      throw new Error("리본 칼선이 한 조각이 아닙니다 (" + u.pieces + "조각) — 칼선과 리본이 안 닿았습니다");
    }
    u.shape.move(kissL, ElementPlacement.PLACEATBEGINNING);
    try { record.cut.remove(); } catch (eOld) {}
    record.cut = u.shape;
    try { if (cutName) u.shape.name = cutName; } catch (eNm1) {}
    try { plate.name = "RibbonPlate"; art.name = "Ribbon_" + rb.key; } catch (eNm2) {}
    _forceCutContourStroke(u.shape, cutSpot);
    sheetDoc.selection = null;
    return { art: art, plate: plate };
  }

  // 실제 경로(PathItem · CompoundPathItem · GroupItem) → 조각 목록 [{ closed, pts: [[ax, ay, lx, ly, rx, ry], …] }] (.evcut 과 같은 모양).
  function _composedItemSubs(item, out) {
    var i, k, pts, pp, list;
    if (!out) out = [];
    if (!item) return out;
    if (item.typename === "PathItem") {
      pts = [];
      for (k = 0; k < item.pathPoints.length; k++) {
        pp = item.pathPoints[k];
        pts.push([pp.anchor[0], pp.anchor[1], pp.leftDirection[0], pp.leftDirection[1], pp.rightDirection[0], pp.rightDirection[1]]);
      }
      out.push({ closed: item.closed, pts: pts });
    } else if (item.typename === "CompoundPathItem") {
      for (i = 0; i < item.pathItems.length; i++) _composedItemSubs(item.pathItems[i], out);
    } else if (item.typename === "GroupItem") {
      list = item.pageItems;
      for (i = 0; i < list.length; i++) _composedItemSubs(list[i], out);
    }
    return out;
  }

  // 실제 칼선 두 개가 need 이상 떨어져 있는가 — 닫힌 조각마다 곧게 펴서 조각끼리 전부 잰다 (단순화 없음). 못 재면 false.
  function _composedCutsApart(cutA, cutB, need) {
    var shapes = [[], []], items = [cutA, cutB], s, i, j, k, subs, flat, pts;
    for (s = 0; s < 2; s++) {
      subs = _composedItemSubs(items[s]);
      for (i = 0; i < subs.length; i++) {
        flat = _composedFlatSub(subs[i], COMPOSED_OUTLINE_STEPS);
        if (!flat || flat.length < 6) continue;
        pts = [];
        for (k = 0; k < flat.length; k += 2) pts.push([flat[k], flat[k + 1]]);
        shapes[s].push(_composedShapeAt(pts, 0, 0, 1, 1));
      }
      if (shapes[s].length === 0) return false;
    }
    for (i = 0; i < shapes[0].length; i++) for (j = 0; j < shapes[1].length; j++) if (_composedShapesNear(shapes[0][i], shapes[1][j], need)) return false;
    return true;
  }

  // 출력 검사 — 실제 칼선(PathItem, bounds 가 항상 정확) 을 재서 계획과 대조한다.
  // v3 감사와 같은 규약이지만 **크기까지** 본다: Composed 는 칼선 박스 = 셀이 계약이다.
  function _composedAuditOutput(records, plan, ctx, gap, inset) {
    var errors = [], cuts = [], perPhoto = [], i, j, sizeTol = COMPOSED_FIT_TOL_MM * MM_TO_PT, gapEps = 0.01 * MM_TO_PT, nested = 0;
    var body = { x: ctx.bL + ctx.padXPt, y: -(ctx.bT - ctx.padYPt), w: ctx.binW, h: ctx.binH };
    for (i = 0; i < plan.counts.length; i++) perPhoto.push(0);
    for (i = 0; i < records.length; i++) {
      var r = records[i], base = r.placement.payload.base;
      try {
        _rangeReadBounds(r.emb.geometricBounds);
        var cut = _rangeReadBounds(r.cut.geometricBounds);
        if (r.emb.hidden || r.cut.hidden) throw new Error("사진 또는 칼선이 숨겨져 있습니다");
        var cell = _rangeCutCell(r, inset);
        var fitTol = sizeTol + ((r.placement.fitTol > 0) ? r.placement.fitTol : 0);   // 받은 판의 어림 셀 (엔진 판은 0)
        if (Math.abs(cut.w - cell.w) > fitTol || Math.abs(cut.h - cell.h) > fitTol) {
          throw new Error("실제 칼선 크기가 계획과 다릅니다 (" + (cut.w / MM_TO_PT).toFixed(2) + "×" + (cut.h / MM_TO_PT).toFixed(2) +
            " vs " + (cell.w / MM_TO_PT).toFixed(2) + "×" + (cell.h / MM_TO_PT).toFixed(2) + "mm)");
        }
        if (!_rangeInsideBox(cut, cell, sizeTol)) throw new Error("실제 칼선이 배정 박스를 벗어났습니다");
        if (!_rangeInsideBox(cut, body, sizeTol)) throw new Error("실제 칼선이 시트 영역을 벗어났습니다");
        for (j = 0; j < cuts.length; j++) {
          var other = cuts[j];
          var separation = Math.max(cut.x - other.x - other.w, other.x - cut.x - cut.w,
                                    cut.y - other.y - other.h, other.y - cut.y - cut.h);
          // 받은 판(손 편집·맞물림)은 칼선 박스 사이가 간격 + 양쪽 흰 테두리보다 좁으면 전부 실제 경로로 다시 잰다
          // (2026-12-04 — 예전엔 간격(1.5mm) 미만만 재서 1.5~3.5mm 로 맞물린 쌍은 만들기 전 검사만 거쳤다). 엔진 판은 예전 그대로.
          if (separation < (plan.manual ? gap + 2 * inset : gap) - gapEps) {
            // 받은 판(손 편집)은 칼선 박스가 겹쳐도 된다 — 실제 경로끼리 간격 + 양쪽 흰 테두리가 남는지 본다 (엔진 판은 예전 그대로).
            if (!(plan.manual && _composedCutsApart(r.cut, other.item, gap + 2 * inset - COMPOSED_OUTLINE_AUDIT_TOL_MM * MM_TO_PT))) {
              throw new Error("실제 칼선 간격이 " + ((plan.manual ? gap + 2 * inset : gap) / MM_TO_PT).toFixed(2) + "mm 미만입니다 (" + other.base + ")");
            }
            nested++;
          }
        }
        cut.base = base;
        cut.item = r.cut;
        cuts.push(cut);
        perPhoto[r.placement.photo]++;
      } catch (eAudit) {
        errors.push({ base: base, error: "출력 검사: " + ((eAudit && eAudit.message) ? eAudit.message : String(eAudit)) });
      }
    }
    if (records.length !== plan.placed.length) {
      errors.push({ base: "시트", error: "사진+칼선 생성 " + records.length + "/" + plan.placed.length + "개 — 배치 누락" });
    }
    for (i = 0; i < perPhoto.length; i++) {
      if (perPhoto[i] !== plan.counts[i]) {
        errors.push({ base: "사진 " + (i + 1), error: "실제 수량 " + perPhoto[i] + "개가 계획 " + plan.counts[i] + "개와 다릅니다" });
      }
    }
    plan.nested = nested;      // 칼선 박스 사이가 간격 + 양쪽 테두리보다 좁은 채 실제 경로 간격으로 통과한 쌍 (완료 창에 적는다)
    return errors;
  }

  // 시트 한 장 생성 (Composed 전용 — Small/Large 의 _produceRangeSheet 는 건드리지 않는다).
  // 순서가 v3 와 다른 점 하나: **칼선을 배치보다 먼저** 준비한다. 크기를 칼선 비율로 정하기 때문이다.
  // 캐시가 있으면 트레이스는 0회 (기존 _buildCutlineCache 그대로 — .evcut 공유).
  // sIdx / sheetTotal = 여러 시트 중 몇 번째 (저장 이름 _sheetNN · 헤더 "sheet 1/2").
  function _produceComposedSheet(ctx, sheetPairs, options, mainIndex, gapPt, cutMarginPt, inputFolder, stamp, sIdx, sheetTotal) {
    var doc = ctx.doc, i;
    for (i = 0; i < sheetPairs.length; i++) {
      sheetPairs[i].cachedCutline = null;
      sheetPairs[i].cutInfo = null;
      sheetPairs[i].cachedArtGroup = null;
      sheetPairs[i].cachedSymbol = null;
      sheetPairs[i].symbolError = null;
      sheetPairs[i].cutCacheHit = false;
    }
    var hero = _composedHero(options.stickerName, ctx.binW, gapPt, options.nameStyle, options.smallName);
    var nameSkipped = hero.skipped, heroSpec = hero.spec;
    // 배치 선택은 주문 보드가 시트마다 넘긴다 (대화창 실행이면 없음 = 기본 배치).
    var layout = (options.layouts && sIdx < options.layouts.length) ? options.layouts[sIdx] : null;
    var packExtras = _composedPackExtras(heroSpec, cutMarginPt, layout, sIdx), decoWant = packExtras.decoWant;
    var printLayer = doc.layers.add();
    printLayer.name = "PrintData";
    var kissLayer = doc.layers.add();
    kissLayer.name = "KissCut";
    var cutSpot = _ensureCutContour(doc);
    var packResult = null, packMs = 0, records = [], failedItems = [], fitCount = 0, decoDrawn = 0, decoMulti = [];
    var nameInfo = null, name2Info = null, drawnDesigns = 0, drawnBases = {}, ribbonDrawn = 0;
    var prevInteraction = app.userInteractionLevel;
    app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
    try {
      // ① 칼선 먼저 — 캐시 히트는 재사용, 미스만 트레이스. 실패하면 크기를 정할 수 없어 여기서 멈춘다.
      var traceFailures = _buildCutlineCache(doc, sheetPairs, cutSpot);
      if (traceFailures.length > 0) {
        throw new Error("칼선 준비 실패 — " + traceFailures[0].base + ": " + traceFailures[0].error);
      }
      for (i = 0; i < sheetPairs.length; i++) {
        var cutAspect = _composedCutAspect(sheetPairs[i].aspect, sheetPairs[i].cutInfo);
        if (!cutAspect) {
          // 트레이스는 실루엣에서 가장 큰 조각을 칼선으로 쓴다 (_largestTraceShape) — 그래도 작으면 실루엣 자체를 먼저 의심한다.
          // 캐시에서 온 값이면 옛 기록·손상일 수 있다 — 지우면 다시 딴다.
          var badCut = sheetPairs[i].cutInfo, badWhy = "칼선 값이 비정상입니다";
          if (badCut && isFinite(badCut.relW) && isFinite(badCut.relH) &&
              (badCut.relW < COMPOSED_CUT_REL_MIN || badCut.relH < COMPOSED_CUT_REL_MIN)) {
            badWhy = "칼선이 사진에 비해 너무 작습니다 (사진 폭의 " + Math.round(badCut.relW * 100) + "% · 높이의 " +
              Math.round(badCut.relH * 100) + "%)";
          }
          throw new Error(badWhy + " — " + sheetPairs[i].base + ". 실루엣(_sil.png)이 검게 제대로 칠해졌는지 확인하고, " +
            "이상 없으면 02_cutout/_cutcache 의 해당 .evcut 을 지우고 다시 실행하세요");
        }
        sheetPairs[i].cutAspect = cutAspect;
      }
      // ② 배치 (순수 계산 — Adobe API 없음)
      var t0 = new Date().getTime();
      // 주문 보드가 자리를 넘겼으면(스위치 켬) 엔진을 다시 돌리지 않고 그 자리 그대로 — _composedManualRes.
      var manualSheet = (options.manual && sIdx < options.manual.length) ? options.manual[sIdx].sheet : null;
      if (manualSheet) {
        // 받은 판은 칼선 윤곽으로 간격을 본다 (보드도 같은 .evcut 경로로 봤다). 윤곽을 못 읽은 사진은 박스로 본다.
        for (i = 0; i < sheetPairs.length; i++) {
          try { sheetPairs[i].outline = _composedOutline(_composedItemSubs(sheetPairs[i].cachedCutline)); }
          catch (eOl) { sheetPairs[i].outline = null; }
        }
        packExtras.ribbon = _composedRibbon(options.ribbon) ? options.ribbon : "";
      }
      if (manualSheet) packResult = _composedManualRes(manualSheet, sheetPairs, mainIndex, ctx.binW, ctx.binH, gapPt, packExtras);
      else packResult = _packComposed(sheetPairs, mainIndex, ctx.binW, ctx.binH, gapPt, packExtras);
      packMs = new Date().getTime() - t0;
      ctx.drawn = true;
      // ③ 사진
      for (i = 0; i < packResult.placed.length; i++) {
        var pl = packResult.placed[i];
        var aiX = ctx.bL + ctx.padXPt + pl.x, aiY = ctx.bT - ctx.padYPt - pl.y;
        try {
          var ref = _placeComposedSticker(doc, pl.payload, aiX, aiY, pl.w, pl.h, cutMarginPt, printLayer, kissLayer, cutSpot);
          // 사진과 칼선에 같은 이름표 — 손으로 옮길 때 레이어 패널에서 짝을 찾는다 (데코·이름 글자와 같은 방식)
          var tag = "ABCDEF".charAt(pl.photo) + _pad2(i + 1) + "_" + pl.inch + "in";
          try { ref.emb.name = "Photo_" + tag; } catch (eEn) {}
          try { ref.cut.name = "Cutline_" + tag; } catch (eCn) {}
          records.push({ emb: ref.emb, cut: ref.cut, placement: pl, x: aiX, y: aiY, w: pl.w, h: pl.h });
        } catch (ePlace) {
          failedItems.push({ base: pl.payload.base, error: (ePlace && ePlace.message) ? ePlace.message : String(ePlace) });
        }
      }
      // ④ 데코 (사진 파이프라인을 타지 않는다)
      for (i = 0; i < packResult.decos.length; i++) {
        var dp = packResult.decos[i];
        try {
          var dr = _drawDecoSticker(doc, dp.payload, ctx.bL + ctx.padXPt + dp.x, ctx.bT - ctx.padYPt - dp.y,
                                    dp.w, dp.h, printLayer, kissLayer, cutSpot);
          decoDrawn++;
          if (dr.pieces > 1) decoMulti.push(dp.payload.deco + " " + dr.pieces);
        } catch (eDeco) {
          failedItems.push({ base: "데코 " + dp.payload.deco, error: (eDeco && eDeco.message) ? eDeco.message : String(eDeco) });
        }
      }
      // ⑤ 이름 (기존 이름 엔진 그대로 — 엔진이 정한 자리에 그리기만 한다. bubble 은 박스 안쪽 여백 namePad 만큼 들여 그린다)
      if (heroSpec && packResult.nameBox) {
        try {
          nameInfo = _drawArtLetterBlock(doc, heroSpec, ctx.bL + ctx.padXPt + packResult.nameBox.x + packResult.namePad,
                                         ctx.bT - ctx.padYPt - packResult.nameBox.y - packResult.namePad, printLayer, kissLayer, cutSpot);
        } catch (eName) {
          failedItems.push({ base: "이름", error: (eName && eName.message) ? eName.message : String(eName) });
        }
      }
      // ⑤-2 작은 이름 — 붙인 글자 (두 스타일 모두, 뺀 판은 없음). 박스 안쪽 여백만큼 들여 그린다.
      if (packResult.name2Box && packResult.name2Spec) {
        try {
          name2Info = _drawArtLetterBlock(doc, packResult.name2Spec, ctx.bL + ctx.padXPt + packResult.name2Box.x + packResult.name2Pad,
                                          ctx.bT - ctx.padYPt - packResult.name2Box.y - packResult.name2Pad, printLayer, kissLayer, cutSpot);
        } catch (eName2) {
          failedItems.push({ base: "작은 이름", error: (eName2 && eName2.message) ? eName2.message : String(eName2) });
        }
      }
      _safeRedrawAndGC();
      // ⑥ 칼선 박스 = 계획 셀 로 맞춘다 (**늘리기·줄이기 둘 다**). 심볼 bounds 기준이 순간마다
      //    캔버스/피사체로 흔들리는 문제(2026-08-25 EVS-1007) 를 실측으로 덮는다. 사진·칼선에 같은 매트릭스.
      for (i = 0; i < records.length; i++) {
        var FX = records[i];
        try {
          var adj = _composedFitAdjustment(FX.cut.geometricBounds, FX.x + cutMarginPt, FX.y - cutMarginPt,
                                           FX.w - 2 * cutMarginPt, FX.h - 2 * cutMarginPt);
          if (Math.abs(adj.scale - 1) < 1e-9 && Math.abs(adj.cx - adj.tx) < 1e-9 && Math.abs(adj.cy - adj.ty) < 1e-9) continue;
          var fmat = app.concatenateMatrix(
            app.concatenateMatrix(app.getTranslationMatrix(-adj.cx, -adj.cy), app.getScaleMatrix(100 * adj.scale, 100 * adj.scale)),
            app.getTranslationMatrix(adj.tx, adj.ty)
          );
          FX.emb.transform(fmat, true, true, true, true, false, Transformation.DOCUMENTORIGIN);
          FX.cut.transform(fmat, true, true, true, true, false, Transformation.DOCUMENTORIGIN);
          fitCount++;
        } catch (eFix) {
          failedItems.push({ base: FX.placement.payload.base, error: "칼선 맞춤 실패: " + ((eFix && eFix.message) ? eFix.message : String(eFix)) });
        }
      }
      // ⑦ 리본 띠 (주문 보드에서 골랐을 때만) — 맞춘 칼선 박스 안 아래 끝에 그리고 칼선을 합친다.
      if (_composedRibbon(options.ribbon)) {
        for (i = 0; i < records.length; i++) {
          try {
            if (_drawRibbonBand(doc, records[i], options.ribbon, printLayer, kissLayer, cutSpot)) ribbonDrawn++;
          } catch (eRib) {
            failedItems.push({ base: records[i].placement.payload.base, error: "리본 띠 실패: " + ((eRib && eRib.message) ? eRib.message : String(eRib)) });
          }
        }
      }
    } finally {
      for (i = 0; i < records.length; i++) {
        var rb = records[i].placement.payload.base;
        if (drawnBases["$" + rb]) continue;
        drawnBases["$" + rb] = true;
        drawnDesigns++;
      }
      try {
        if (packResult) _drawProductionHeader(options, drawnDesigns, ctx.headerRightText, sIdx + 1, sheetTotal);
      } catch (eHdr) {
        failedItems.push({ base: "헤더", error: "헤더 생성 실패: " + ((eHdr && eHdr.message) ? eHdr.message : String(eHdr)) });
      }
      _cleanupTraceStash(doc);
      _closeArtLibs();
      app.userInteractionLevel = prevInteraction;
    }

    try { kissLayer.move(doc, ElementPlacement.PLACEATBEGINNING); } catch (eKiss) {}
    try { printLayer.move(doc, ElementPlacement.PLACEATEND); } catch (ePrint) {}
    doc.selection = null;

    var outputErrors = _composedAuditOutput(records, packResult, ctx, gapPt, cutMarginPt);
    for (i = 0; i < outputErrors.length; i++) failedItems.push(outputErrors[i]);

    var savedPath = "", saveError = "";
    try {
      if (failedItems.length > 0) {
        throw new Error("제작 검증 실패 " + failedItems.length + "건 — " + failedItems[0].error + " (문서를 확인하고 다시 생성하세요)");
      }
      var outFolder = _resolveOutputFolder(inputFolder);
      var saveFile = new File(outFolder.fsName + "/" + stamp + "_" + RANGE_TAGS[COMPOSED_KEY] + "_sheet" + _pad2(sIdx + 1) + ".ai");
      _saveAi(doc, saveFile);
      savedPath = saveFile.fsName;
    } catch (eSave) {
      saveError = (eSave && eSave.message) ? eSave.message : String(eSave);
    }

    var cutCacheHits = 0, symbolOk = 0;
    for (i = 0; i < sheetPairs.length; i++) {
      if (sheetPairs[i].cutCacheHit) cutCacheHits++;
      if (sheetPairs[i].cachedSymbol) symbolOk++;
    }
    return { doc: doc, pairs: sheetPairs, mainIndex: mainIndex, packResult: packResult, packMs: packMs, records: records,
             savedPath: savedPath, saveError: saveError, failedItems: failedItems, fitCount: fitCount,
             decoDrawn: decoDrawn, decoWant: decoWant, decoMulti: decoMulti, nameSpec: heroSpec, nameSkipped: nameSkipped,
             name2Info: name2Info, ribbonDrawn: ribbonDrawn,
             ribbonWant: packResult ? _composedRibbonCount(options.ribbon, packResult.placed) : 0,
             nameInfo: nameInfo, drawnDesigns: drawnDesigns, cutCacheHits: cutCacheHits, symbolOk: symbolOk };
  }

  // ── 사진 종류 판별 (Illustrator 쪽) ─────────────────────────────────
  // 얼굴 측정 앱을 띄워 Vision 결과를 받고, _cutcache/<이름>.evface 에 남긴다.
  // 캐시 = 측정값(probe) + 운영자가 확정한 종류(type). PSD 가 바뀌면 다시 잰다. 지워도 안전하다.
  function _composedFaceCacheFile(pair) {
    var f = _cutCacheFileFor(pair);
    if (!f) return null;
    return new File(f.absoluteURI.replace(/\.evcut$/i, COMPOSED_FACE_CACHE_EXT));
  }

  function _composedFaceFingerprint(pair) {
    var size = -1, mtime = -1;
    try { size = pair.psd.length; } catch (eSz) {}
    try { mtime = Math.floor(pair.psd.modified.getTime() / 1000); } catch (eMt) {}
    return size + "," + mtime;
  }

  function _readFaceCache(pair) {
    var f = _composedFaceCacheFile(pair), text = null, lines, i, raw = null, type = null, src = null, rec;
    if (!f || !f.exists) return null;
    try {
      f.encoding = "UTF-8";
      if (!f.open("r")) return null;
      text = f.read();
      f.close();
    } catch (eR) {
      try { f.close(); } catch (eC) {}
      return null;
    }
    if (!text) return null;
    lines = text.split(/\r\n|\r|\n/);
    if (lines[0] !== COMPOSED_FACE_CACHE_FORMAT) return null;
    for (i = 1; i < lines.length; i++) {
      if (lines[i].substring(0, 4) === "src=") src = lines[i].substring(4);
      else if (lines[i].substring(0, 6) === "probe=") raw = lines[i].substring(6);
      else if (lines[i].substring(0, 5) === "type=") type = lines[i].substring(5);
    }
    if (src !== _composedFaceFingerprint(pair)) return null;
    rec = _composedParseProbe(raw);
    if (!rec) return null;
    if (type !== null && type !== COMPOSED_TYPE_NONE && _composedTypeIndex(type) < 0) type = null;
    return { rec: rec, raw: raw, type: type };
  }

  function _writeFaceCache(pair, raw, type) {
    var f = _composedFaceCacheFile(pair);
    if (!f || !raw) return false;
    try {
      if (!f.parent.exists) f.parent.create();
      f.encoding = "UTF-8";
      f.lineFeed = "Unix";
      if (!f.open("w")) return false;
      f.write(COMPOSED_FACE_CACHE_FORMAT + "\nsrc=" + _composedFaceFingerprint(pair) + "\nprobe=" + raw + "\n" +
              (type ? "type=" + type + "\n" : ""));
      f.close();
      return true;
    } catch (eW) {
      try { f.close(); } catch (eC) {}
      return false;
    }
  }

  function _composedFaceProbeApp() {
    var scriptDir = (new File($.fileName)).parent;
    var candidates = [scriptDir.fsName + "/" + COMPOSED_FACE_PROBE_APP,
                      scriptDir.parent.fsName + "/" + COMPOSED_FACE_PROBE_APP];
    for (var i = 0; i < candidates.length; i++) {
      var f = new File(candidates[i]);
      if (f.exists) return f;
    }
    return null;
  }

  // 사진마다 측정값을 모은다 (캐시 우선, 없는 것만 앱으로). skip[i] 가 참인 사진(파일명 표시로 종류가 정해진 사진)은
  // 캐시도 앱도 안 거친다. 실패해도 던지지 않는다 — error 에 적고
  // 확인 창에서 운영자가 고르게 한다. 반환 { recs[], raw[], saved[], cached, measured, ms, error }.
  function _composedProbeFaces(pairs, skip) {
    var out = { recs: [], raw: [], saved: [], cached: 0, measured: 0, ms: 0, error: "" };
    var t0 = new Date().getTime(), miss = [], i, k, c, skipped;
    for (i = 0; i < pairs.length; i++) {
      skipped = !!(skip && skip[i]);
      c = skipped ? null : _readFaceCache(pairs[i]);
      out.recs.push(c ? c.rec : null);
      out.raw.push(c ? c.raw : null);
      out.saved.push(c ? c.type : null);
      if (c) out.cached++;
      else if (!skipped) miss.push(i);
    }
    if (miss.length === 0) return out;
    var appFile = _composedFaceProbeApp();
    if (!appFile) {
      out.error = "얼굴 측정 앱이 없습니다 (" + COMPOSED_FACE_PROBE_APP + ")";
      return out;
    }
    var dir = new Folder(Folder.temp.fsName + "/everstory_face");
    var inDir = new Folder(dir.fsName + "/in");
    try {
      if (!dir.exists) dir.create();
      if (!inDir.exists) inDir.create();
      var old = inDir.getFiles();
      for (k = 0; k < old.length; k++) { try { old[k].remove(); } catch (eOld) {} }
      // 앱이 바탕화면을 직접 읽으면 macOS 권한 창이 뜰 수 있어 임시 폴더 복사본을 넘긴다.
      var id = "range-" + t0 + "-" + Math.floor(Math.random() * 1000000), req = ["id=" + id], map = {};
      for (k = 0; k < miss.length; k++) {
        var dst = new File(inDir.fsName + "/" + k + ".psd");
        if (!pairs[miss[k]].psd.copy(dst)) throw new Error("사진 복사 실패 — " + pairs[miss[k]].base);
        req.push("file=" + dst.fsName);
        map["p" + dst.fsName] = miss[k];
      }
      var rf = new File(dir.fsName + "/request.txt");
      rf.encoding = "UTF-8";
      rf.lineFeed = "Unix";
      if (!rf.open("w")) throw new Error("요청 파일을 쓸 수 없습니다");
      rf.write(req.join("\n") + "\n");
      rf.close();
      var res = new File(dir.fsName + "/result.txt");
      if (res.exists) res.remove();
      if (!appFile.execute()) throw new Error("얼굴 측정 앱을 실행하지 못했습니다");
      var text = null, waited = 0;
      while (waited < COMPOSED_FACE_PROBE_TIMEOUT_MS) {
        if (res.exists) {
          res.encoding = "UTF-8";
          if (res.open("r")) { text = res.read(); res.close(); }
          if (text && text.indexOf("\nid=" + id + "\n") >= 0) break;
          text = null;
        }
        $.sleep(100);
        waited += 100;
      }
      if (!text) throw new Error("얼굴 측정 시간 초과 (" + (COMPOSED_FACE_PROBE_TIMEOUT_MS / 1000) + "초)");
      var lines = text.split(/\r\n|\r|\n/);
      for (k = 0; k < lines.length; k++) {
        if (lines[k].substring(0, 2) !== "F|") continue;
        var parts = lines[k].split("|");           // F | 경로 | ok | 얼굴수 | 박스 | 사람수 | 동물수
        if (parts.length !== 7) continue;
        var idx = map["p" + parts[1]];
        if (idx === undefined) continue;
        var raw = parts.slice(2).join("|"), rec = _composedParseProbe(raw);
        if (!rec) continue;
        out.recs[idx] = rec;
        out.raw[idx] = raw;
        out.measured++;
        _writeFaceCache(pairs[idx], raw, "");
      }
      if (out.measured < miss.length) out.error = "측정 결과 누락 " + (miss.length - out.measured) + "장";
    } catch (eP) {
      out.error = (eP && eP.message) ? eP.message : String(eP);
    }
    try {
      var left = inDir.getFiles();
      for (k = 0; k < left.length; k++) left[k].remove();
    } catch (eCl) {}
    out.ms = new Date().getTime() - t0;
    return out;
  }

  // 사진마다 {key, note, confirm, saved, named, given} — 파일명 표시가 있으면 그것(누끼 저장 때 정한 값)이 이긴다.
  // 표시가 없으면 주문 보드 미리보기에서 고른 종류(given = { "$base": key }), 운영자가 전에 확정한 종류, 자동 판별 순.
  function _composedGuessTypes(pairs, probe, given) {
    var out = [], i, relH, cc, g, nt, pick;
    for (i = 0; i < pairs.length; i++) {
      nt = _composedNameType(pairs[i].base);
      if (nt) {
        out.push({ key: nt.key, note: "파일명 " + nt.token, confirm: false, saved: false, named: true, given: false });
        continue;
      }
      pick = given ? given["$" + pairs[i].base] : undefined;
      if (pick !== undefined) {
        out.push({ key: pick, note: "미리보기에서 고름", confirm: false, saved: false, named: false, given: true });
        continue;
      }
      if (pairs[i].sizeRange) {
        out.push({ key: COMPOSED_TYPE_NONE, note: "크기 직접", confirm: false, saved: false, named: false, given: true });
        continue;
      }
      relH = 1;
      cc = _readCutCache(pairs[i]);
      if (cc && cc.cutInfo && cc.cutInfo.relH >= COMPOSED_CUT_REL_MIN && cc.cutInfo.relH <= 1.01) relH = cc.cutInfo.relH;
      g = _composedClassify(probe.recs[i], relH);
      if (probe.saved[i]) out.push({ key: probe.saved[i], note: g.note, confirm: false, saved: true, named: false, given: false });
      else out.push({ key: g.key, note: g.note, confirm: g.confirm, saved: false, named: false, given: false });
    }
    return out;
  }

  // 확인 창 — 파일명 표시가 없는 사진마다 종류(= 크기 범위)를 보여주고 고치게 한다. 취소면 null.
  // 표시로 정해진 사진은 한 줄 요약만 보여준다 (바꾸려면 파일명 표시를 고친다).
  // 고칠 사진이 많으면 열을 늘린다 (한 열 COMPOSED_DIALOG_ROWS 행) — 창이 화면 아래로 넘치지 않게.
  function _composedTypeDialog(pairs, probe, guesses, mainIndex) {
    var dlg = new Window("dialog", "사진 종류 확인 — Composed");
    dlg.orientation = "column";
    dlg.alignChildren = "fill";
    dlg.margins = 18;
    dlg.spacing = 10;
    var ask = [], namedN = 0, i, t, c, r, cnt, row, nm, info, dd, sel;
    for (i = 0; i < pairs.length; i++) {
      if (guesses[i].named || guesses[i].given) namedN++;
      else ask.push(i);
    }
    dlg.add("statictext", undefined, "크기는 사진 종류가 정합니다 (긴 변 인치 범위). 자동 판별이 틀렸으면 고쳐 주세요.");
    if (namedN > 0) {
      var kinds = [];
      for (t = 0; t < COMPOSED_SHOT_TYPES.length; t++) {
        cnt = 0;
        for (i = 0; i < pairs.length; i++) {
          if ((guesses[i].named || guesses[i].given) && guesses[i].key === COMPOSED_SHOT_TYPES[t].key) cnt++;
        }
        if (cnt > 0) kinds.push(COMPOSED_SHOT_TYPES[t].label + " " + cnt);
      }
      dlg.add("statictext", undefined, "파일명 표시(SML·MED·BIG)·미리보기로 정한 사진 " + namedN + "장: " + kinds.join(" · ") +
        " — 바꾸려면 파일명을 고치세요.");
    }
    if (probe.error) {
      var warn = dlg.add("statictext", undefined, "⚠ 자동 판별 일부 안 됨 — " + probe.error + ". 해당 사진은 직접 고르세요.");
      try { warn.graphics.foregroundColor = warn.graphics.newPen(warn.graphics.PenType.SOLID_COLOR, [0.75, 0.2, 0.1], 1); } catch (eW) {}
    }
    // 열은 최대 3개 (1440pt 폭 화면 안) — 그보다 많으면 열마다 행이 늘어난다.
    var cols = Math.max(1, Math.min(3, Math.ceil(ask.length / COMPOSED_DIALOG_ROWS))), perCol = Math.max(1, Math.ceil(ask.length / cols));
    var panel = dlg.add("panel", undefined, "파일명 표시 없는 사진 " + ask.length + "장  (★ = 메인)");
    panel.orientation = "row";
    panel.alignChildren = "top";
    panel.margins = [14, 18, 14, 14];
    panel.spacing = 18;
    var colGroups = [];
    for (c = 0; c < cols; c++) {
      colGroups.push(panel.add("group"));
      colGroups[c].orientation = "column";
      colGroups[c].alignChildren = "fill";
      colGroups[c].spacing = 6;
    }
    var labels = [], drops = [];
    for (t = 0; t < COMPOSED_SHOT_TYPES.length; t++) labels.push(_composedTypeLabel(COMPOSED_SHOT_TYPES[t].key));
    labels.push(_composedTypeLabel(COMPOSED_TYPE_NONE) + " (제한 없음)");
    for (i = 0; i < pairs.length; i++) drops.push(null);
    for (r = 0; r < ask.length; r++) {
      i = ask[r];
      row = colGroups[Math.floor(r / perCol)].add("group");
      row.orientation = "row";
      row.alignChildren = "center";
      row.spacing = 8;
      nm = row.add("statictext", undefined, (i === mainIndex ? "★ " : "    ") + pairs[i].base);
      nm.preferredSize = [cols > 1 ? 160 : 250, 20];
      info = row.add("statictext", undefined, guesses[i].note + (guesses[i].saved ? " · 저장됨" : "") + (guesses[i].confirm ? "  ← 확인" : ""));
      info.preferredSize = [cols > 1 ? 95 : 170, 20];
      if (guesses[i].confirm) {
        try { info.graphics.foregroundColor = info.graphics.newPen(info.graphics.PenType.SOLID_COLOR, [0.75, 0.2, 0.1], 1); } catch (eI) {}
      }
      dd = row.add("dropdownlist", undefined, labels);
      dd.preferredSize = [cols > 1 ? 165 : 210, 24];
      sel = _composedTypeIndex(guesses[i].key);
      dd.selection = sel >= 0 ? sel : labels.length - 1;
      drops[i] = dd;
    }
    var btns = dlg.add("group");
    btns.alignment = "right";
    btns.add("button", undefined, "취소", { name: "cancel" });
    var ok = btns.add("button", undefined, "생성", { name: "ok" });
    ok.active = true;
    if (dlg.show() !== 1) return null;
    var out = [], s;
    for (i = 0; i < pairs.length; i++) {
      if (!drops[i]) { out.push(guesses[i].key); continue; }
      s = drops[i].selection ? drops[i].selection.index : labels.length - 1;
      out.push(s < COMPOSED_SHOT_TYPES.length ? COMPOSED_SHOT_TYPES[s].key : COMPOSED_TYPE_NONE);
    }
    return out;
  }

  // 완료 창 — 작은 이름 한 줄. pr = 배치 결과, info = _drawArtLetterBlock 결과 (그리기 실패면 null). 뺀 판은 "" (머리 줄이 알린다).
  function _composedName2Line(pr, info) {
    var n2 = pr.name2Spec, joined, line;
    if (!n2) return "";
    if (!pr.name2Box) return "    ⚠ 작은 이름: 들어갈 자리가 없어 못 넣음\n";
    joined = _nameJoined(n2);
    line = "    작은 이름 (" + (joined ? "붙인 글자" : "떨어진 글자") + "): 글자 " + (Math.round(n2.unitMm * 10) / 10) + "mm · " +
      (Math.round(n2.cellW / MM_TO_PT * 10) / 10) + " × " + (Math.round(n2.cellH / MM_TO_PT * 10) / 10) + "mm · 칼선 = 글자 윤곽 (여백 0";
    if (info && joined && info.pieces > 1) line += " · " + info.pieces + "조각";
    if (info && !joined) line += " · 글자마다";
    line += ")";
    if (info && info.missingGlyphs && info.missingGlyphs.length) line += "  ⚠ 라이브러리에 없는 글자: " + info.missingGlyphs.join(",");
    if (!info) line += "  ⚠ 그리기 실패";
    return line + "\n";
  }

  // 완료 메시지 — 운영자가 "계획대로 나왔는지" 를 한 화면에서 확인한다. 시트마다 한 덩어리.
  // outs = 만들어진 시트들 (_produceComposedSheet 결과), plan = _composedDeal 결과, err = 중단 이유.
  // notes = { preview: [미리보기와 다른 점…], body: "템플릿 크기 경고" } (없으면 null).
  function _composedMessage(options, pairsArg, plan, outs, err, probe, notes) {
    var rim = _composedRimMm(options), saved = 0, i, j, s;
    var nameStyle = _nameStyle(options.nameStyle) || COMPOSED_NAME_STYLES[0];
    for (s = 0; s < outs.length; s++) if (outs[s].savedPath) saved++;
    // 여러 줄 중첩 삼항은 ExtendScript 에서 틀린 값이 나온 적이 있다 — if/else 로 만든다.
    var stickerLine = "(없음 — 이름·데코 안 넣음)";
    if (options.stickerName) {
      stickerLine = options.stickerName + " · 스타일 " + nameStyle.label + " (글자마다 따로)";
      if (options.smallName === false) stickerLine += " · 작은 이름 뺌";
      else stickerLine += " + 작은 이름 붙인 글자 " + COMPOSED_NAME2_JOIN_UNIT_MM + "mm";
    }
    var msg = "완료: Composed 시트 " + saved + "/" + plan.length + "장 생성\n\n" +
      "스크립트: " + SCRIPT_VARIANT + "\n" +
      "고객 이름: " + options.nameText + "\n" +
      "스티커 이름: " + stickerLine + "\n" +
      "구성: 사진 " + pairsArg.length + "장 → " + plan.length + "시트 (시트당 최대 " + COMPOSED_PER_SHEET + "장 · 큰 사진 고르게)" +
      " · 크기 = 인치 사다리 긴 변 " + COMPOSED_GRADES_IN.join("·") + "\" · 종류 범위보다 작게 줄이지 않음\n" +
      "       흰 테두리 " + rim + "mm (칼선 = 사진 윤곽 · 테두리만큼 바깥으로 오프셋해도 이웃과 " +
      GAP_DEFAULT_MM + "mm 남는다) · 칼선 박스 최소 간격 " + (GAP_DEFAULT_MM + 2 * rim) + "mm\n";
    if (probe) {
      var namedN = probe.named || 0, givenN = probe.given || 0, autoN = pairsArg.length - namedN - givenN;
      msg += "사진 종류: 파일명 표시 " + namedN + "장" +
        (givenN > 0 ? " · 미리보기에서 고름 " + givenN + "장" : "") +
        (autoN > 0 ? " · 자동 판별 " + autoN + "장 (측정 " + probe.measured + " · 캐시 " + probe.cached + " · " + probe.ms + "ms)" : "") +
        (probe.error ? "  ⚠ " + probe.error : "") + "\n";
    }
    if (options.preview) {
      if (notes && notes.preview && notes.preview.length > 0) {
        msg += "⚠ 주문 보드 미리보기와 다름 — " + notes.preview.join(" / ") + "\n";
      } else {
        msg += "주문 보드 미리보기와 같음 (시트 나눔·스티커 수" + (options.preview.sigs ? "·자리" : "") +
          (options.preview.decos ? "·데코" : "") + ")\n";
      }
    }
    if (notes && notes.body) msg += "⚠ " + notes.body + "\n";
    var ribbonSpec = _composedRibbon(options.ribbon);
    if (ribbonSpec) {
      var ribDrawn = 0, ribWant = 0;
      for (s = 0; s < outs.length; s++) { ribDrawn += outs[s].ribbonDrawn || 0; ribWant += outs[s].ribbonWant || 0; }
      msg += "리본 띠: " + ribbonSpec.label + " · " + ribDrawn + "장 (" + COMPOSED_RIBBON_MIN_IN + "\" 이상 스티커 · 칼선 = 사진 윤곽 + 리본)";
      if (ribDrawn !== ribWant) msg += "  ⚠ 계획 " + ribWant + "장과 다름";
      msg += "\n";
    }
    var failed = [];
    for (s = 0; s < outs.length; s++) {
      var out = outs[s], sp = out.pairs, pr = out.packResult, parts = [], ladder = [];
      for (i = 0; i < sp.length; i++) {
        var areaI = 0;
        for (j = 0; j < pr.placed.length; j++) if (pr.placed[j].photo === i) areaI += pr.placed[j].w * pr.placed[j].h;
        parts.push("ABCDEF".charAt(i) + (i === out.mainIndex ? "*" : "") + " " + sp[i].base +
          " [" + _composedTypeLabel(pr.types[i]) + (pr.ranges && pr.ranges[i] ? " → 크기 직접 " + _composedRangeLabel(pr.ranges[i]) : "") +
          (sp[i].shotNote ? " · " + sp[i].shotNote : "") + "]" +
          " ×" + pr.counts[i] + " " + Math.round(areaI / pr.area * 1000) / 10 + "%");
      }
      for (i = 0; i < COMPOSED_GRADES_IN.length; i++) {
        if (pr.gradeCounts[i] > 0) ladder.push(COMPOSED_GRADES_IN[i] + "\"×" + pr.gradeCounts[i]);
      }
      msg += "\n── 시트 " + (s + 1) + "/" + plan.length + " · 사진 " + sp.length + "장 · 메인 " + sp[out.mainIndex].base + "\n" +
        "배치: " + (pr.layout ? _composedLayoutLabel(pr.layout) : "기본") + (pr.manual ? " · 주문 보드가 넘긴 자리 그대로" : "") + "\n" +
        "생성 스티커 " + out.records.length + "장 (계획 " + pr.placed.length + " = 사다리 " + (pr.placed.length - pr.extras) +
        " + 빈틈 추가 " + pr.extras + ") · 디자인 " + out.drawnDesigns + "개\n" +
        "    사다리: " + ladder.join(" · ") + "\n" +
        "    사진 면적 " + (pr.evaluation.artFill * 100).toFixed(1) + "% (칼선 박스 " + (pr.fill * 100).toFixed(1) +
        "%) · 같은 사진 최소 거리 " + (pr.evaluation.minDup > 900 ? "-" : pr.evaluation.minDup.toFixed(0) + "mm") +
        " · 가장 큰 빈 곳 " + pr.evaluation.hole + "mm · 배치 " + out.packMs + "ms\n" +
        "    사진별:\n      " + parts.join("\n      ") + "\n";
      if (pr.manual && pr.approx > 0) msg += "    칼선 크기를 어림한 스티커 " + pr.approx + "장 — 받은 칸 안에 맞춤 (차이 " + COMPOSED_MANUAL_SIZE_TOL_MM + "mm 이하)\n";
      if (pr.manual && pr.nested > 0) {
        msg += "    칼선 박스 사이 " + (GAP_DEFAULT_MM + 2 * rim) + "mm 안으로 맞물린 쌍 " + pr.nested + "개 — 실제 칼선끼리 간격 " + GAP_DEFAULT_MM + "mm + 양쪽 흰 테두리 확인\n";
      }
      if (pr.manual && pr.resized.length > 0) {
        msg += "    ⚠ 실제 칼선 크기가 미리보기와 달라 실제 크기로 그린 스티커 (가운데는 그대로): " + pr.resized.join(", ") + "\n";
      }
      if (pr.missing.length > 0) msg += "    ⚠ 자리가 없어 못 넣은 슬롯: " + pr.missing.join(", ") + "\n";
      if (pr.skipped && pr.skipped.length > 0) msg += "    빈자리가 없어(또는 같은 사진 바로 옆뿐이라) 뺀 채움 조각: " + pr.skipped.join(", ") + "\n";
      if (out.nameSpec) {
        msg += "    이름 스티커 (" + nameStyle.label + "): 아트 알파벳 유닛 " + (Math.round(out.nameSpec.unitMm * 10) / 10) + "mm · " +
          (Math.round(out.nameSpec.cellW / MM_TO_PT * 10) / 10) + " × " + (Math.round(out.nameSpec.cellH / MM_TO_PT * 10) / 10) + "mm";
        if (out.nameSpec.whole && out.nameSpec.halo > 0) {
          msg += " (흰 테두리 " + (Math.round(out.nameSpec.halo / MM_TO_PT * 10) / 10) + "mm 포함)";
          if (out.nameInfo && out.nameInfo.pieces !== 1) msg += "  ⚠ 흰 테두리가 " + out.nameInfo.pieces + "조각 — 칼선이 여러 개";
        } else if (out.nameSpec.whole) {
          msg += " · 칼선 = 글자 윤곽 (여백 0 · 글자마다)";   // bubble 첫 이름 = 떨어진 글자 (글자 SIL)
        }
        if (out.nameInfo && out.nameInfo.missingGlyphs && out.nameInfo.missingGlyphs.length) {
          msg += "  ⚠ 라이브러리에 없는 글자: " + out.nameInfo.missingGlyphs.join(",");
        }
        msg += (out.nameInfo ? "" : "  ⚠ 그리기 실패") + "\n";
        msg += _composedName2Line(pr, out.name2Info);
      } else if (out.nameSkipped) {
        msg += "    ⚠ 이름 스티커 없음: " + out.nameSkipped + "\n";
      }
      if (out.decoWant > 0) {
        var bubbleNames = [], decoNames = [];
        for (i = 0; i < pr.decos.length; i++) {
          if (pr.decos[i].payload.bubble) bubbleNames.push(pr.decos[i].payload.deco + " " + pr.decos[i].payload.sizeMm + "mm");
          else decoNames.push(pr.decos[i].payload.deco);
        }
        msg += "    데코 스티커 (" + nameStyle.label + "): " + out.decoDrawn + "/" + out.decoWant + "개 (말풍선 포함 · 빈틈에만) — 말풍선 " +
          (bubbleNames.length ? bubbleNames.join(", ") : "0 (들어갈 자리 없음)") + (decoNames.length ? " · " + decoNames.join(", ") : "");
        if (nameStyle.decoBorder) {
          msg += " · 칼선 = 그림 윤곽 (여백 0" + (out.decoMulti && out.decoMulti.length ? " · 여러 조각: " + out.decoMulti.join(", ") : "") + ")";
        }
        msg += "\n";
      }
      msg += "    칼선 캐시 " + out.cutCacheHits + "/" + sp.length + " 히트 · 심볼 " + out.symbolOk + "/" + sp.length +
        (out.fitCount > 0 ? " · 칼선 맞춤 " + out.fitCount + "장" : "") + "\n";
      if (out.savedPath) msg += "    저장: " + out.savedPath + "\n";
      else msg += "    ⚠ 저장 안 됨: " + out.saveError + "\n";
      for (i = 0; i < out.failedItems.length; i++) failed.push(out.failedItems[i]);
    }
    if (err) msg += "\n⚠ 시트 " + (outs.length + 1) + " 생성 중단 (이후 시트 안 만듦): " + err + "\n";
    if (outs.length > 0) {
      msg += "\n손볼 때: 사진(Photo_…)과 칼선(Cutline_…)은 같은 이름끼리 함께 옮기고, 칼선끼리 " + (GAP_DEFAULT_MM + 2 * rim) + "mm 이상 띄우세요.\n" +
        "마지막에 KissCut 칼선을 " + rim + "mm 바깥으로 오프셋하면 흰 테두리가 됩니다.\n";
      if (options.stickerName) {
        if (nameStyle.whole && nameStyle.halo > 0) {
          msg += nameStyle.label + " 이름(NameHalo · Cutline_name)은 흰 테두리가 이미 들어 있어요 — 같이 오프셋해도 " +
            "이웃과 간격이 남도록 칼선 여백만큼 자리를 더 잡아 두었어요.\n";
        }
        // 붙인 글자 = 작은 이름 (Cutline_name2 — 두 스타일 모두, 뺀 판은 없다) · bubble 데코.
        var multiCut = [];
        if (options.smallName !== false) multiCut.push("붙인 글자 이름");
        if (nameStyle.decoBorder) multiCut.push("데코");
        if (multiCut.length > 0) {
          msg += multiCut.join("·") + " 칼선이 여러 조각이면 오프셋 뒤에도 겹친 채 따로 남으니 합치세요 (Pathfinder 더하기).\n";
        }
      }
    }
    if (failed.length > 0) {
      var seen = {};
      msg += "\n제작 오류 (그 시트는 저장 안 함 — 원인을 확인한 뒤 다시 생성):";
      for (i = 0; i < failed.length; i++) {
        var key = "$" + failed[i].base + ":" + failed[i].error;
        if (seen[key]) continue;
        seen[key] = true;
        msg += "\n- " + failed[i].base + ": " + failed[i].error;
      }
    }
    return msg;
  }

  // 템플릿 body 크기가 미리보기 상수(COMPOSED_PREVIEW_BODY_MM)와 다르면 경고 한 줄, 같으면 "".
  function _composedBodyNote(bodyPath) {
    try {
      var gb = bodyPath.geometricBounds, w = (gb[2] - gb[0]) / MM_TO_PT, h = (gb[1] - gb[3]) / MM_TO_PT;
      if (Math.abs(w - COMPOSED_PREVIEW_BODY_MM[0]) > 0.05 || Math.abs(h - COMPOSED_PREVIEW_BODY_MM[1]) > 0.05) {
        return "템플릿 body 가 " + (Math.round(w * 100) / 100) + " × " + (Math.round(h * 100) / 100) + "mm 인데 미리보기는 " +
          COMPOSED_PREVIEW_BODY_MM[0] + " × " + COMPOSED_PREVIEW_BODY_MM[1] + "mm 로 계산한다 — COMPOSED_PREVIEW_BODY_MM 을 고칠 것";
      }
    } catch (eBody) {}
    return "";
  }

  // 창이 쓸 수 있는 화면 높이(pt). Retina 에서 $.screens 가 **절반 값**을 준다 (2026-09-16 실측: 1512×982 화면의
  // 쓸 수 있는 영역 1512×872 → 756×436, 대화창 크기는 실제 pt) — 600 보다 작게 나오면 두 배로 본다. 못 읽으면 800.
  function _screenHeight() {
    try {
      var list = $.screens, pick = null, i, h;
      for (i = 0; list && i < list.length; i++) if (list[i].primary || !pick) pick = list[i];
      if (pick && pick.bottom > pick.top) {
        h = pick.bottom - pick.top;
        return (h < 600) ? h * 2 : h;
      }
    } catch (eScr) {}
    return 800;
  }

  // 긴 완료 메시지 — alert 는 화면 밖으로 넘치므로 스크롤되는 글상자 창으로 보여준다.
  function _showReportDialog(title, text) {
    var dlg = new Window("dialog", title);
    dlg.orientation = "column";
    dlg.alignChildren = "fill";
    dlg.margins = 16;
    dlg.spacing = 10;
    var box = dlg.add("edittext", undefined, text, { multiline: true, scrolling: true, readonly: true });
    box.preferredSize = [780, Math.max(240, Math.min(620, _screenHeight() - 220))];
    var btns = dlg.add("group");
    btns.alignment = "right";
    btns.add("button", undefined, "확인", { name: "ok" });
    return dlg;
  }

  // Composed 실행 — 선택한 사진 전부 (장수 제한 없음). 종류를 정한 뒤 시트당 최대 COMPOSED_PER_SHEET 장으로
  // 나눠 시트마다 만든다. Small/Large 의 메인 흐름(시트 계획·루프) 을 타지 않는다.
  function _runComposed(inputFolder, pairs, options, testConfig) {
    var layoutPairs = (options.selectedPairs && options.selectedPairs.length > 0) ? options.selectedPairs : pairs;
    var msgText, i, s;
    var mainIndex = _composedMainIndex(layoutPairs, options.mainBase);
    if (mainIndex < 0) {
      msgText = "메인 사진 \"" + options.mainBase + "\" 이 선택한 사진 안에 없습니다.";
      if (testConfig) { testConfig.lastMessage = msgText; } else { alert(msgText); }
      return;
    }
    var templateFile = _resolveTemplate();
    if (!templateFile || !templateFile.exists) {
      msgText = "template_cutout_v2.ait를 찾을 수 없습니다.";
      if (testConfig) { testConfig.lastMessage = msgText; } else { alert(msgText); }
      return;
    }
    // 캔버스 비율 — 칼선 비율(_composedCutAspect) 의 기준이라 실패하면 추측하지 않고 멈춘다.
    for (i = 0; i < layoutPairs.length; i++) {
      try {
        _measurePairAspect(layoutPairs[i]);
      } catch (eAsp) {
        msgText = "사진 비율을 읽지 못했습니다 — " + layoutPairs[i].base + ": " + ((eAsp && eAsp.message) ? eAsp.message : String(eAsp));
        if (testConfig) { testConfig.lastMessage = msgText; } else { alert(msgText); }
        return;
      }
    }
    // 사진 종류 = 크기 범위. 파일명 표시(SML·MED·BIG)가 있는 사진은 그 표시가, 주문 보드 미리보기에서 종류를 고른
    // 사진은 그 값이 정한다 — 둘 다 측정·확인 창 없음. 나머지만 자동 판별(Vision) → 확인 창 → 확정값을 캐시에 남긴다.
    // 주문 보드에서 크기를 직접 고른 사진(sizeRange)은 그 범위를 쓰므로 측정할 필요가 없다.
    var named = [], namedCount = 0, givenCount = 0, decidedCount = 0, probe, decided = [];
    var given = options.shotTypes || null, ranges = options.sizeRanges || null, caps = options.maxCopies || null;
    for (i = 0; i < layoutPairs.length; i++) {
      layoutPairs[i].sizeRange = (ranges && ranges["$" + layoutPairs[i].base]) ? ranges["$" + layoutPairs[i].base] : null;
      // 장수 상한은 종류 판별과 무관하다 (크기 범위를 대신하지 않는다) — 배치 계획에만 쓴다.
      layoutPairs[i].maxCopies = (caps && caps["$" + layoutPairs[i].base]) ? caps["$" + layoutPairs[i].base] : 0;
      named.push(_composedNameType(layoutPairs[i].base) !== null);
      decided.push(named[i] || (given !== null && given["$" + layoutPairs[i].base] !== undefined) || layoutPairs[i].sizeRange !== null);
      if (named[i]) namedCount++;
      else if (decided[i]) givenCount++;
      if (decided[i]) decidedCount++;
    }
    if ((testConfig && testConfig.skipProbe) || decidedCount === layoutPairs.length) {
      probe = { recs: [], raw: [], saved: [], cached: 0, measured: 0, ms: 0,
                error: (testConfig && testConfig.skipProbe) ? "테스트 — 측정 건너뜀" : "" };
      for (i = 0; i < layoutPairs.length; i++) { probe.recs.push(null); probe.raw.push(null); probe.saved.push(null); }
    } else {
      probe = _composedProbeFaces(layoutPairs, decided);
    }
    probe.named = namedCount;
    probe.given = givenCount;
    var guesses = _composedGuessTypes(layoutPairs, probe, given), types = [];
    if (testConfig) {
      for (i = 0; i < layoutPairs.length; i++) types.push(testConfig.shotTypes ? testConfig.shotTypes[i] : guesses[i].key);
      testConfig.lastProbe = probe;
      testConfig.lastGuesses = guesses;
    } else if (decidedCount === layoutPairs.length) {
      for (i = 0; i < layoutPairs.length; i++) types.push(guesses[i].key);   // 전부 정해졌다 — 확인 창 없음
    } else {
      types = _composedTypeDialog(layoutPairs, probe, guesses, mainIndex);
      if (!types) return;
    }
    for (i = 0; i < layoutPairs.length; i++) {
      layoutPairs[i].shotType = types[i];
      layoutPairs[i].shotNote = guesses[i].note;
      if (!testConfig && probe.raw[i] && types[i] !== probe.saved[i]) _writeFaceCache(layoutPairs[i], probe.raw[i], types[i]);
    }
    // 시트 나누기 — 종류가 정해진 뒤라야 큰 사진을 시트마다 고르게 나눌 수 있다.
    var maxIns = [];
    for (i = 0; i < layoutPairs.length; i++) maxIns.push(_composedPairMaxIn(layoutPairs[i]));
    // 주문 보드가 자리를 넘겼으면 시트 나눔도 보드가 정한 그대로 (받은 판의 사진 목록).
    var plan = options.manual ? _composedManualPlan(options.manual, layoutPairs) : _composedDeal(maxIns, mainIndex);
    var padXPt = BODY_PADDING_X_MM * MM_TO_PT, padYPt = BODY_PADDING_Y_MM * MM_TO_PT;
    // Composed 는 칼선 여백 = 흰 테두리. 셀 = 사진 + 2×rim 이라 사진 크기(등급 인치)는 안 줄어든다.
    var gapPt = GAP_DEFAULT_MM * MM_TO_PT, cutMarginPt = _composedRimMm(options) * MM_TO_PT;
    var stamp = _timestamp(), outs = [], err = "", notes = { preview: [], body: "" };
    for (s = 0; s < plan.length; s++) {
      var sheetPairs = [], sheetMain = 0;
      for (i = 0; i < plan[s].photos.length; i++) {
        if (plan[s].photos[i] === plan[s].main) sheetMain = i;
        sheetPairs.push(layoutPairs[plan[s].photos[i]]);
      }
      var sctx = _openSheetContext(templateFile, padXPt, padYPt);
      if (sctx.error) { err = sctx.error; break; }
      if (s === 0) notes.body = _composedBodyNote(sctx.bodyPath);
      // 템플릿 좌표는 72/25.4 로 저장돼 있어 MM_TO_PT(2.834645)로 잰 미리보기 영역과 1e-4pt 쯤 다르다 — 그 차이만으로
      // 같은 선택의 자리가 미세하게 어긋나 지문 비교가 틀어졌다 (2026-09-16). 허용 오차 안이면 미리보기와 같은 값으로 계산한다
      // (그리는 기준점 bL·bT 는 그대로). 다르면 잰 값을 쓰고 _composedBodyNote 가 경고한다.
      var pbin = _composedPreviewBin();
      if (Math.abs(sctx.binW - pbin.w) <= COMPOSED_FIT_TOL_MM * MM_TO_PT && Math.abs(sctx.binH - pbin.h) <= COMPOSED_FIT_TOL_MM * MM_TO_PT) {
        sctx.binW = pbin.w;
        sctx.binH = pbin.h;
      }
      try {
        outs.push(_produceComposedSheet(sctx, sheetPairs, options, sheetMain, gapPt, cutMarginPt, inputFolder, stamp, s, plan.length));
      } catch (eProduce) {
        err = (eProduce && eProduce.message) ? eProduce.message : String(eProduce);
        try { if (sctx.doc && !sctx.drawn) sctx.doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eCl) {}
        break;
      }
    }
    var planned = [], sigs = [], decoNames = [], dn;
    for (s = 0; s < outs.length; s++) {
      planned.push(outs[s].packResult.placed.length);
      sigs.push(outs[s].packResult.sig);
      dn = [];
      for (i = 0; i < outs[s].packResult.decos.length; i++) dn.push(outs[s].packResult.decos[i].payload.deco);
      decoNames.push(dn);
    }
    notes.preview = _composedPreviewDiff(options.preview, plan, planned, layoutPairs, sigs, decoNames);
    msgText = _composedMessage(options, layoutPairs, plan, outs, err, probe, notes);
    if (testConfig) {
      testConfig.lastMessage = msgText;
      testConfig.lastPlan = plan;
      testConfig.lastComposedAll = outs;      // 래퍼가 실제 칼선 치수를 재는 용도
      testConfig.lastComposed = outs.length > 0 ? outs[0] : null;
    } else {
      _showReportDialog("Composed 완료", msgText).show();
    }
    if (testConfig && testConfig.closeAfter) {
      for (s = 0; s < outs.length; s++) {
        try { outs[s].doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eTc) {}
      }
    }
  }

  function _drawProductionHeader(options, photoCount, headerRightText, sheetNo, sheetTotal) {
    // 템플릿의 info > header > header_right TextFrame 값만 교체 (mixed.jsx 와 같은 3줄 형식).
    var sizeToken = RANGE_LABELS[options.range];
    var orderNum = options.orderNumber ? options.orderNumber : "—";
    var line1 = _nfcHangul(options.nameText) + " • " + sizeToken + " • " + options.material;
    var line2 = photoCount + " design(s)";
    if (sheetTotal && sheetTotal > 1) {
      line2 += " • sheet " + sheetNo + "/" + sheetTotal;
    }
    var line3 = "Order: " + orderNum + " | date: " + options.orderDate;

    headerRightText.contents = line1 + "\r" + line2 + "\r" + line3;
    _applyHangulFontOverride(headerRightText, _resolveHangulFont());
  }

  // ═════════════════════════════════════════════════════════
  //  UI
  // ═════════════════════════════════════════════════════════

  // 스티커 이름 → 이름 스펙 (시트 생성·주문 보드 미리보기 공용). 반환 { spec, skipped } —
  // 한글·숫자·너무 긴 이름은 spec 없이 skipped 에 이유 (그 시트는 이름·데코 없이 사진만).
  // nameStyle = COMPOSED_NAME_STYLES 키 (비우면 retro, 모르는 키면 예외). 스펙에 스타일이 실려 데코·그리기까지 따라간다.
  // smallName === false = 작은 이름(붙인 글자)을 뺀다 (주문 보드 옵션, 2026-09-23) — spec.smallName 으로 실려
  // _composedPackExtras 가 본다 (미리보기·시트 생성 모두 이 함수로 스펙을 만든다). 그 밖의 값이면 넣는다.
  function _composedHero(stickerName, binW, gapPt, nameStyle, smallName) {
    if (!_nameStyle(nameStyle)) throw new Error("알 수 없는 이름 스타일: " + nameStyle);
    if (!stickerName) return { spec: null, skipped: "" };
    var ns = _rangeNameSpec(stickerName, binW, gapPt, nameStyle);
    if (!ns) return { spec: null, skipped: "" };
    if (ns.skipped) return { spec: null, skipped: ns.skipped };
    var maxW = Math.min(RANGE_HERO_MAX_W_MM, binW / MM_TO_PT - 2 * RANGE_MARGIN_X_MM) * MM_TO_PT;
    var spec = _rangeHeroSpec(stickerName, maxW, nameStyle) || ns;
    if (smallName === false) spec.smallName = false;
    return { spec: spec, skipped: "" };
  }

  // 작은 이름 스펙 (2026-09-23 사용자) — 첫 이름(떨어진 글자)과 같은 글자·알파벳을 **붙인 글자**로: 글자 틀 겹침
  // COMPOSED_NAME2_JOIN_GAP · 줄 사이 COMPOSED_NAME2_JOIN_LINE_GAP · 이름 전체 칼선 하나 · bubble 옆 장식 있음 (예전 버블
  // 첫 이름 모양). 글자 높이 COMPOSED_NAME2_JOIN_UNIT_MM, 폭이 RANGE_HERO_MAX_W_MM 을 넘으면 유닛을 낮춘다.
  // 아트 이름이 아니거나(한글·숫자 — 첫 이름도 없다) 첫 이름이 이미 붙인 글자면 null.
  // drawTag "2" = 레이어 이름 표시 (Letter2_… · Cutline_name2). 넣을지는 _composedPackExtras 가 정한다 (spec.smallName).
  function _composedName2Spec(heroSpec) {
    if (!heroSpec || !heroSpec.isArt || _nameJoined(heroSpec)) return null;
    var words = [], i, spec, maxW = RANGE_HERO_MAX_W_MM * MM_TO_PT;
    for (i = 0; i < heroSpec.lines.length; i++) words.push(heroSpec.lines[i].join(""));
    spec = _letterBlockSpec(words.join(" "), COMPOSED_NAME2_JOIN_UNIT_MM, "NAME2", heroSpec.nameStyle,
      { joined: true, gapRatio: COMPOSED_NAME2_JOIN_GAP, lineGapRatio: COMPOSED_NAME2_JOIN_LINE_GAP, coreOnly: false });
    if (!spec || !spec.isArt) return null;
    if (spec.cellW > maxW) spec = _letterBlockResize(spec, _letterUnitToFit(spec, maxW));
    spec.drawTag = "2";
    return spec;
  }

  // _packComposed 의 extras (시트 생성·미리보기 공용) — 데코는 이름이 있을 때만. layout = 배치 선택 (없으면 기본).
  // 이름 스타일은 heroSpec 에서 온다. rimBox 스타일(bubble)은 이름·데코 박스를 칼선 여백(rimPt)만큼 넓히고 그 안쪽에 그린다 (pad).
  // sheetIndex = 몇 번째 시트인지 (0부터, 없으면 0) — 데코·말풍선 시작 자리 (_composedDecoStart · _composedBubbleStart).
  // name2 = 작은 이름 박스 { w, h, pad, spec } — 두 스타일 모두 칼선 여백만큼 박스를 넓힌다 (마지막 오프셋 자리).
  //   첫 이름 스펙이 smallName === false (주문 보드에서 뺌)면 null = 예전 판 그대로.
  function _composedPackExtras(heroSpec, rimPt, layout, sheetIndex) {
    var style = heroSpec ? _nameStyle(heroSpec.nameStyle) : null;
    var pad = (style && style.rimBox && rimPt > 0) ? rimPt : 0;
    var name2 = (heroSpec && heroSpec.smallName === false) ? null : _composedName2Spec(heroSpec), pad2 = (rimPt > 0) ? rimPt : 0;
    return { hero: heroSpec ? { w: pad ? heroSpec.cellW + 2 * pad : heroSpec.cellW,
                                h: pad ? heroSpec.cellH + 2 * pad : heroSpec.cellH, pad: pad } : null,
             name2: name2 ? { w: name2.cellW + 2 * pad2, h: name2.cellH + 2 * pad2, pad: pad2, spec: name2 } : null,
             decoWant: heroSpec ? COMPOSED_DECO_MAX : 0, rimPt: rimPt, layout: layout ? layout : null,
             nameStyle: style ? style.key : null, decoPad: pad, decoStart: _composedDecoStart(heroSpec, sheetIndex),
             bubbleWant: heroSpec ? COMPOSED_BUBBLE_MAX : 0, bubbleStart: _composedBubbleStart(heroSpec, sheetIndex) };
  }

  // 주문 보드 미리보기가 넘긴 값 → 대화창 options (2026-09-16). 사진은 base 로 찾는다 — 한글 NFD/NFC 차이는 _nfcHangul 로 맞춘다.
  // 폴더에 없는 사진이 하나라도 있으면 만들지 않는다 (미리보기 뒤에 파일이 바뀐 것 — 추측해서 빼거나 바꾸지 않는다).
  // 반환 { options } 또는 { error }.
  function _composedLaunchOptions(cfg, pairsArg) {
    var byKey = {}, sel = [], shot = {}, i, p, key, t, mainBase = "", cut = null, material = null, layouts = null, ls;
    var sizes = {}, rng, copies = {}, capN, manual = null, ms, mb, j, picked = {}, onSheet = {};
    if (!cfg || !cfg.bases || !cfg.bases.length) return { error: "미리보기에서 고른 사진이 없습니다." };
    for (i = 0; i < pairsArg.length; i++) byKey["$" + _nfcHangul(pairsArg[i].base)] = pairsArg[i];
    for (i = 0; i < cfg.bases.length; i++) {
      p = byKey["$" + _nfcHangul(String(cfg.bases[i]))];
      if (!p) return { error: "미리보기에서 고른 사진이 폴더에 없습니다: " + cfg.bases[i] + " — 보드에서 미리보기를 새로 고친 뒤 다시 만드세요." };
      sel.push(p);
    }
    if (cfg.mainBase) {
      p = byKey["$" + _nfcHangul(String(cfg.mainBase))];
      if (!p) return { error: "메인 사진이 폴더에 없습니다: " + cfg.mainBase };
      mainBase = p.base;
    }
    if (cfg.shotTypes) {
      for (key in cfg.shotTypes) {
        if (!cfg.shotTypes.hasOwnProperty(key)) continue;
        p = byKey["$" + _nfcHangul(key)];
        t = String(cfg.shotTypes[key]);
        if (!p) return { error: "종류를 고른 사진이 폴더에 없습니다: " + key };
        if (t !== COMPOSED_TYPE_NONE && _composedTypeIndex(t) < 0) return { error: "알 수 없는 사진 종류: " + t };
        shot["$" + p.base] = t;
      }
    }
    for (i = 0; i < CUT_MARGIN_VALUES.length; i++) if (CUT_MARGIN_VALUES[i] === Number(cfg.cutMarginMm)) cut = CUT_MARGIN_VALUES[i];
    if (cut === null) return { error: "칼선 여백 값이 이상합니다: " + cfg.cutMarginMm };
    for (i = 0; i < MATERIAL_OPTIONS.length; i++) if (MATERIAL_OPTIONS[i] === String(cfg.material)) material = MATERIAL_OPTIONS[i];
    if (material === null) return { error: "알 수 없는 재질: " + cfg.material };
    if (!_trim(cfg.nameText || "")) return { error: "고객 이름이 비어 있습니다." };
    // 사진마다 직접 고른 크기 범위 { base: [최소, 최대] } (없는 사진은 종류 범위).
    if (cfg.sizeRanges !== undefined && cfg.sizeRanges !== null) {
      if (typeof cfg.sizeRanges !== "object" || cfg.sizeRanges instanceof Array) return { error: "크기 범위 값이 이상합니다." };
      for (key in cfg.sizeRanges) {
        if (!cfg.sizeRanges.hasOwnProperty(key)) continue;
        p = byKey["$" + _nfcHangul(key)];
        if (!p) return { error: "크기를 고른 사진이 폴더에 없습니다: " + key };
        rng = _composedSizeRange(cfg.sizeRanges[key]);
        if (!rng) return { error: "크기 범위 값이 이상합니다: " + key };
        sizes["$" + p.base] = rng;
      }
    }
    // 사진마다 정한 장수 상한 { base: 장수 } (없는 사진은 엔진이 정한다).
    if (cfg.maxCopies !== undefined && cfg.maxCopies !== null) {
      if (typeof cfg.maxCopies !== "object" || cfg.maxCopies instanceof Array) return { error: "장수 상한 값이 이상합니다." };
      for (key in cfg.maxCopies) {
        if (!cfg.maxCopies.hasOwnProperty(key)) continue;
        p = byKey["$" + _nfcHangul(key)];
        if (!p) return { error: "장수를 정한 사진이 폴더에 없습니다: " + key };
        capN = _composedCopyCap(cfg.maxCopies[key]);
        if (!capN) return { error: "장수 상한 값이 이상합니다: " + key };
        copies["$" + p.base] = capN;
      }
    }
    // 이름 스타일 (없으면 첫 번째 = retro). 모르는 값이면 만들지 않는다.
    var nameStyle = COMPOSED_NAME_STYLES[0].key;
    if (cfg.nameStyle !== undefined && cfg.nameStyle !== null && cfg.nameStyle !== "") {
      if (typeof cfg.nameStyle !== "string" || !_nameStyle(cfg.nameStyle)) {
        return { error: "알 수 없는 이름 스타일: " + cfg.nameStyle + " — 보드에서 미리보기를 새로 고친 뒤 다시 만드세요." };
      }
      nameStyle = cfg.nameStyle;
    }
    // 작은 이름(붙인 글자) 넣기 — 없으면 넣는다 (2026-09-23). true/false 가 아니면 만들지 않는다.
    var smallName = true;
    if (cfg.smallName !== undefined && cfg.smallName !== null) {
      if (typeof cfg.smallName !== "boolean") {
        return { error: "작은 이름 값이 이상합니다: " + cfg.smallName + " — 보드에서 미리보기를 새로 고친 뒤 다시 만드세요." };
      }
      smallName = cfg.smallName;
    }
    // 리본 띠 (없으면 안 두른다, 2026-11-27). 모르는 값이면 만들지 않는다.
    var ribbon = "";
    if (cfg.ribbon !== undefined && cfg.ribbon !== null && cfg.ribbon !== "") {
      if (typeof cfg.ribbon !== "string" || !_composedRibbon(cfg.ribbon)) {
        return { error: "알 수 없는 리본 띠: " + cfg.ribbon + " — 보드에서 미리보기를 새로 고친 뒤 다시 만드세요." };
      }
      ribbon = cfg.ribbon;
    }
    // 시트마다 고른 배치 (없으면 기본). 이상한 값이면 만들지 않는다 — 미리보기와 다른 시트가 조용히 나오면 안 된다.
    if (cfg.layouts !== undefined && cfg.layouts !== null) {
      if (!(cfg.layouts instanceof Array)) return { error: "배치 선택 값이 이상합니다." };
      layouts = [];
      for (i = 0; i < cfg.layouts.length; i++) {
        ls = _composedLayoutSpec(cfg.layouts[i]);
        if (!ls) return { error: "알 수 없는 배치 선택 (시트 " + (i + 1) + ") — 보드에서 미리보기를 새로 고친 뒤 다시 만드세요." };
        layouts.push(ls);
      }
    }
    // 자리 직접 넘기기 (2026-12-03) — 시트마다 사진 목록 + 스티커 자리. 있으면 엔진을 다시 돌리지 않는다 (_composedManualRes).
    // 모양이 이상하면 만들지 않는다. 자리 값 자체는 시트를 만들 때 실제 칼선 비율과 함께 본다.
    if (cfg.manual !== undefined && cfg.manual !== null) {
      if (!(cfg.manual instanceof Array) || cfg.manual.length < 1) return { error: "넘겨받은 자리 값이 이상합니다." };
      for (i = 0; i < sel.length; i++) picked["$" + sel[i].base] = true;
      manual = [];
      for (i = 0; i < cfg.manual.length; i++) {
        ms = cfg.manual[i];
        if (!ms || !(ms.bases instanceof Array) || ms.bases.length < 1 || ms.bases.length > COMPOSED_PER_SHEET ||
            !(ms.photos instanceof Array)) {
          return { error: "넘겨받은 자리 값이 이상합니다 (시트 " + (i + 1) + ") — 보드에서 미리보기를 새로 고친 뒤 다시 만드세요." };
        }
        mb = [];
        for (j = 0; j < ms.bases.length; j++) {
          p = byKey["$" + _nfcHangul(String(ms.bases[j]))];
          if (!p || !picked["$" + p.base]) return { error: "넘겨받은 시트 " + (i + 1) + " 의 사진이 고른 사진 안에 없습니다: " + ms.bases[j] };
          if (onSheet["$" + p.base]) return { error: "같은 사진이 두 번 들어 있습니다: " + p.base };
          onSheet["$" + p.base] = true;
          mb.push(p);
        }
        j = 0;
        if (typeof ms.main === "number" && ms.main >= 0 && ms.main < mb.length && Math.floor(ms.main) === ms.main) j = ms.main;
        manual.push({ pairs: mb, main: j, sheet: ms });
      }
      for (i = 0; i < sel.length; i++) {
        if (!onSheet["$" + sel[i].base]) return { error: "고른 사진이 어느 시트에도 없습니다: " + sel[i].base + " — 보드에서 미리보기를 새로 고친 뒤 다시 만드세요." };
      }
    }
    return { options: {
      nameText: _trim(cfg.nameText),
      mainBase: mainBase,
      stickerName: _trim(cfg.stickerName || ""),
      nameStyle: nameStyle,
      smallName: smallName,
      ribbon: ribbon,
      material: material,
      orderNumber: _trim(cfg.orderNumber || ""),
      orderDate: _trim(cfg.orderDate || "") || _todayIso(),
      range: COMPOSED_KEY,
      candidate: 0,
      cutMarginMm: cut,
      selectedPairs: sel,
      shotTypes: shot,
      sizeRanges: sizes,
      maxCopies: copies,
      layouts: layouts,
      manual: manual,
      preview: cfg.expect || null
    } };
  }

  // 미리보기가 예상한 시트 나눔·스티커 수·자리 → 실제와 다른 점 (없으면 빈 배열). 이유는 짐작하지 않고 차이만 적는다.
  // expect = { sheets: [[base…]…], stickers: [n…], sigs: [지문…], decos: [[모양…]…] }, plan = _composedDeal 결과,
  // counts = 시트별 계획 스티커 수, sigs = 시트별 배치 지문 (_composedLayoutSig). 수가 다르면 자리는 따로 적지 않는다.
  // decos = 시트별 데코 모양 이름 목록 — expect.decos 가 있으면(새 보드) 자리가 같을 때 모양까지 비교한다.
  function _composedPreviewDiff(expect, plan, counts, layoutPairs, sigs, decos) {
    var notes = [], s, i, want, got;
    if (!expect) return notes;
    if (expect.sheets && expect.sheets.length !== plan.length) {
      notes.push("시트 수: 미리보기 " + expect.sheets.length + "장 → 실제 " + plan.length + "장");
    }
    for (s = 0; s < plan.length; s++) {
      if (expect.sheets && expect.sheets[s]) {
        want = [];
        got = [];
        for (i = 0; i < expect.sheets[s].length; i++) want.push(_nfcHangul(String(expect.sheets[s][i])));
        for (i = 0; i < plan[s].photos.length; i++) got.push(_nfcHangul(layoutPairs[plan[s].photos[i]].base));
        if (want.join("|") !== got.join("|")) notes.push("시트 " + (s + 1) + ": 사진 구성이 미리보기와 다름");
      }
      if (expect.stickers && s < counts.length && typeof expect.stickers[s] === "number" && expect.stickers[s] !== counts[s]) {
        notes.push("시트 " + (s + 1) + ": 스티커 미리보기 " + expect.stickers[s] + "장 → 실제 " + counts[s] + "장");
      } else if (expect.sigs && sigs && s < sigs.length && typeof expect.sigs[s] === "string" && expect.sigs[s] !== "" &&
                 expect.sigs[s] !== sigs[s]) {
        notes.push("시트 " + (s + 1) + ": 스티커 자리가 미리보기와 다름");
      } else if (expect.decos && decos && s < decos.length && expect.decos[s] instanceof Array &&
                 expect.decos[s].join(",") !== decos[s].join(",")) {
        notes.push("시트 " + (s + 1) + ": 데코 모양이 미리보기와 다름");
      }
    }
    return notes;
  }

  // n 장을 고르면 시트별 장수 (대화창 표시용 — _composedDeal 과 같은 나눔).
  function _composedSheetSizes(n) {
    var zeros = [], out = [], plan, k;
    for (k = 0; k < n; k++) zeros.push(0);
    plan = _composedDeal(zeros, 0);
    for (k = 0; k < plan.length; k++) out.push(plan[k].photos.length);
    return out;
  }

  // 대화창 — Composed 전용 (2026-09-16 사용자: 크기 범위·배치 후보 선택을 뺐고, 사진 수 제한이 없다).
  // 두 열: 왼쪽 = 이름·헤더·칼선 여백, 오른쪽 = 사진 목록·메인. 목록 높이를 화면 높이에 맞춰 버튼이 화면 밖으로 안 나간다.
  function _showDialog(pairsArg, defaultName) {
    var gray = [0.45, 0.45, 0.45], i;
    function _hint(parent, text, w, lines) {
      var st = parent.add("statictext", undefined, text, { multiline: true });
      st.preferredSize = [w, 16 * lines];
      try { st.graphics.foregroundColor = st.graphics.newPen(st.graphics.PenType.SOLID_COLOR, gray, 1); } catch (eH) {}
      return st;
    }
    function _panel(parent, title) {
      var p = parent.add("panel", undefined, title);
      p.orientation = "column";
      p.alignChildren = "fill";
      p.margins = [12, 16, 12, 12];
      p.spacing = 6;
      return p;
    }
    function _labeledRow(parent, label) {
      var g = parent.add("group");
      g.orientation = "row";
      g.alignChildren = "center";
      g.add("statictext", undefined, label).preferredSize = [56, 20];
      return g;
    }

    var dlg = new Window("dialog", SCRIPT_TITLE);
    dlg.orientation = "column";
    dlg.alignChildren = "fill";
    dlg.margins = 16;
    dlg.spacing = 12;
    var cols = dlg.add("group");
    cols.orientation = "row";
    cols.alignChildren = "top";
    cols.spacing = 16;
    var left = cols.add("group");
    left.orientation = "column";
    left.alignChildren = "fill";
    left.spacing = 10;
    var right = cols.add("group");
    right.orientation = "column";
    right.alignChildren = "fill";
    right.spacing = 10;

    // ── 왼쪽 ──
    var nameInput = _panel(left, "고객 이름").add("edittext", undefined, defaultName || "");
    nameInput.preferredSize = [300, 24];

    // 스티커 이름 — 헤더의 고객 이름과 **별개**다 (선물이면 받는 사람 이름). 비우면 이름 스티커도 데코도 안 넣는다.
    var stickerPanel = _panel(left, "스티커 이름 (비우면 이름·데코 없음)");
    var stickerInput = stickerPanel.add("edittext", undefined, "");
    stickerInput.preferredSize = [300, 24];
    _hint(stickerPanel, "A–Z 이름 → 위쪽 아트 알파벳 + 말풍선·데코 최대 " + COMPOSED_DECO_MAX + "개(빈틈). 한글·숫자 이름은 아직 사진만.", 300, 2);

    var detailPanel = _panel(left, "헤더 정보");
    var materialDropdown = _labeledRow(detailPanel, "재질").add("dropdownlist", undefined, MATERIAL_OPTIONS);
    materialDropdown.selection = 0;
    materialDropdown.preferredSize = [234, 24];
    var orderInput = _labeledRow(detailPanel, "주문번호").add("edittext", undefined, "");
    orderInput.preferredSize = [234, 24];
    var dateInput = _labeledRow(detailPanel, "날짜").add("edittext", undefined, _todayIso());
    dateInput.preferredSize = [234, 24];

    // 칼선 여백 = 흰 테두리 (셀 = 사진 + 2×여백). 기본 COMPOSED_RIM_MM.
    var cutPanel = _panel(left, "칼선 여백 (= 흰 테두리)");
    cutPanel.orientation = "row";
    cutPanel.spacing = 12;
    var cutRadios = [];
    for (i = 0; i < CUT_MARGIN_OPTIONS.length; i++) {
      cutRadios.push(cutPanel.add("radiobutton", undefined, CUT_MARGIN_OPTIONS[i]));
      cutRadios[i].value = (CUT_MARGIN_VALUES[i] === COMPOSED_RIM_MM);
    }

    // ── 오른쪽 ──
    var pairsPanel = _panel(right, "사진 (여러 장 선택 · 장수 제한 없음)");
    var pairItems = [];
    for (i = 0; i < pairsArg.length; i++) pairItems.push(pairsArg[i].base);
    var pairsListbox = pairsPanel.add("listbox", undefined, pairItems, {
      multiselect: true,
      numberOfColumns: 1,
      showHeaders: false
    });
    // 창 높이 ≈ 목록 + 330pt (제목줄·안내·메인·버튼). 화면이 낮으면 목록을 줄인다.
    pairsListbox.preferredSize = [380, Math.max(160, Math.min(360, _screenHeight() - 330))];
    var countLabel = pairsPanel.add("statictext", undefined, "선택: 0장");
    countLabel.preferredSize = [380, 18];
    _hint(pairsPanel, "기본은 앞 " + COMPOSED_DEFAULT_SELECT + "장 — ⌘+클릭으로 더하거나 빼세요. 시트당 최대 " + COMPOSED_PER_SHEET +
      "장이라 넘치면 시트를 늘리고, 큰 사진을 시트마다 고르게 나눕니다.", 380, 2);
    function _syncCount() {
      var n = pairsListbox.selection ? pairsListbox.selection.length : 0;
      var sizes = _composedSheetSizes(n);
      countLabel.text = "선택: " + n + "장" + (n > 0 ? " → " + sizes.length + "시트" + (sizes.length > 1 ? " (" + sizes.join("+") + ")" : "") : "");
    }
    pairsListbox.onChange = _syncCount;
    var initialSel = [];
    for (i = 0; i < pairItems.length && i < COMPOSED_DEFAULT_SELECT; i++) initialSel.push(pairsListbox.items[i]);
    pairsListbox.selection = initialSel;
    _syncCount();

    // 메인 사진 — 기본은 **선택 목록의 첫 사진**. 시트가 여럿이면 메인이 든 시트 말고는 각 시트의 가장 큰 종류가 메인.
    var mainPanel = _panel(right, "메인 사진 (가장 크게)");
    var mainItems = ["첫 번째 선택 사진 (기본)"];
    for (i = 0; i < pairsArg.length; i++) mainItems.push(pairsArg[i].base);
    var mainDropdown = mainPanel.add("dropdownlist", undefined, mainItems);
    mainDropdown.selection = 0;
    mainDropdown.preferredSize = [380, 24];
    _hint(mainPanel, "시트가 여럿이면 나머지 시트의 메인은 자동 (그 시트의 가장 큰 종류).", 380, 1);

    var btnGroup = dlg.add("group");
    btnGroup.alignment = "right";
    btnGroup.spacing = 10;
    btnGroup.add("button", undefined, "취소", { name: "cancel" });
    var okBtn = btnGroup.add("button", undefined, "생성", { name: "ok" });
    okBtn.active = true;

    okBtn.onClick = function () {
      if (!_trim(nameInput.text)) {
        alert("고객 이름이 비어 있습니다.");
        return;
      }
      var sel = pairsListbox.selection;
      if (!sel || sel.length === 0) {
        alert("사진을 한 장 이상 고르세요.");
        return;
      }
      if (mainDropdown.selection && mainDropdown.selection.index > 0) {
        var wantBase = pairsArg[mainDropdown.selection.index - 1].base, found = false;
        for (var mk = 0; mk < sel.length; mk++) {
          if (pairsArg[sel[mk].index].base === wantBase) found = true;
        }
        if (!found) {
          alert("메인 사진 \"" + wantBase + "\" 이 선택한 사진 안에 없습니다.");
          return;
        }
      }
      dlg.close(1);
    };

    if (dlg.show() !== 1) return null;

    var cutMarginMm = COMPOSED_RIM_MM;
    for (i = 0; i < cutRadios.length; i++) {
      if (cutRadios[i].value) { cutMarginMm = CUT_MARGIN_VALUES[i]; break; }
    }
    var materialText = (materialDropdown.selection !== null) ? materialDropdown.selection.text : MATERIAL_OPTIONS[0];
    var selectedPairs = [];
    if (pairsListbox.selection) {
      for (i = 0; i < pairsListbox.selection.length; i++) selectedPairs.push(pairsArg[pairsListbox.selection[i].index]);
    }
    if (selectedPairs.length === 0) {
      alert("사진이 선택되지 않았습니다.");
      return null;
    }
    var mainBaseText = "";
    if (mainDropdown.selection && mainDropdown.selection.index > 0) {
      mainBaseText = pairsArg[mainDropdown.selection.index - 1].base;
    }
    return {
      nameText: _trim(nameInput.text),
      mainBase: mainBaseText,
      stickerName: _trim(stickerInput.text),
      material: materialText,
      orderNumber: _trim(orderInput.text),
      orderDate: _trim(dateInput.text) || _todayIso(),
      range: COMPOSED_KEY,
      candidate: 0,
      cutMarginMm: cutMarginMm,
      selectedPairs: selectedPairs
    };
  }

  // ═════════════════════════════════════════════════════════
  //  아래는 Everstory_mixed.jsx (2026-09-06) 그대로 — 페어 수집 · 템플릿 · 칼선 캐시 ·
  //  트레이스 · 사진 배치 · 저장. 고칠 일이 있으면 mixed.jsx 를 먼저 고치고 여기로 복사한다.
  //  (_collectPairs 만 3버킷/tier 토큰 파싱을 뺐다 — Small/Large 는 파일명 토큰을 쓰지 않고,
  //   Composed 는 base 끝 표시를 _composedNameType 으로 따로 읽어 사진 종류로 쓴다.)
  // ═════════════════════════════════════════════════════════

  function _collectPairs(folder) {
    var pngFiles = folder.getFiles(function (f) {
      return f instanceof File && /_sil\.png$/i.test(f.name);
    });

    pngFiles.sort(function (a, b) {
      return a.name < b.name ? -1 : (a.name > b.name ? 1 : 0);
    });

    var out = [];
    for (var i = 0; i < pngFiles.length; i++) {
      // pngFiles[i].name 은 ExtendScript 가 URL-encoded 로 반환 (macOS NFD 한글 포함).
      // PSD 매칭은 같은 raw 형태로 (filesystem 매칭 보장), base 만 decodeURI 로 사람용 표시.
      var pngName = pngFiles[i].name;
      var psdName = pngName.replace(/_sil\.png$/i, "_clean.psd");
      var psdFile = new File(folder.fsName + "/" + psdName);
      if (psdFile.exists) {
        out.push({
          psd: psdFile,
          sil: pngFiles[i],
          base: _decodeName(pngName.replace(/_sil\.png$/i, ""))
        });
      }
    }
    return out;
  }

  function _decodeName(s) {
    try { return decodeURI(s); } catch (e) { return s; }
  }

  // 종횡비 — PNG IHDR 직독 (시그니처 8B + length 4B + "IHDR" 4B + width/height 각 4B big-endian).
  // 디자인당 임시문서 1개를 열던 비용 제거. 직독 실패(비표준 파일 등) 시에만 임시문서 방식 폴백.
  function _pngAspect(silFile) {
    var f = new File(silFile.absoluteURI);
    try {
      f.encoding = "BINARY";
      if (!f.open("r")) return 0;
      var head = f.read(24);
      f.close();
      if (!head || head.length < 24) return 0;
      function B(i) { return head.charCodeAt(i) & 0xFF; }
      if (B(0) !== 0x89 || B(1) !== 0x50 || B(2) !== 0x4E || B(3) !== 0x47) return 0;
      if (head.substring(12, 16) !== "IHDR") return 0;
      var w = B(16) * 16777216 + B(17) * 65536 + B(18) * 256 + B(19);
      var h = B(20) * 16777216 + B(21) * 65536 + B(22) * 256 + B(23);
      if (w <= 0 || h <= 0) return 0;
      return w / h;
    } catch (e) {
      try { f.close(); } catch (e2) {}
      return 0;
    }
  }

  function _measurePairAspect(pair) {
    if (pair.aspect) return pair.aspect;
    var a = _pngAspect(pair.sil);
    if (a > 0) { pair.aspect = a; return a; }
    var doc = _newDocForImage();
    try {
      var p = doc.layers[0].placedItems.add();
      p.file = pair.sil;
      pair.aspect = p.width / p.height;
    } finally {
      try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (e) {}
    }
    return pair.aspect;
  }

  function _deriveDefaultCustomerName(folder) {
    if (!folder) return "";
    try {
      var name = decodeURIComponent(folder.name);
      if (name === "02_cutout" && folder.parent) {
        return decodeURIComponent(folder.parent.name);
      }
      return name;
    } catch (e) {
      return "";
    }
  }

  function _resolveTemplate() {
    var scriptDir = (new File($.fileName)).parent;
    var candidates = [
      scriptDir.fsName + "/templates/template_cutout_v2.ait",
      scriptDir.parent.fsName + "/templates/template_cutout_v2.ait"
    ];
    for (var i = 0; i < candidates.length; i++) {
      var f = new File(candidates[i]);
      if (f.exists) return f;
    }
    return File.openDialog("template_cutout_v2.ait 위치 선택", "*.ait");
  }

  function _openTemplateDoc(templateFile) {
    var doc = app.open(templateFile);
    try {
      var rfx = doc.rasterEffectSettings;
      rfx.colorModel = RasterizationColorModel.DEFAULTCOLORMODEL;
      rfx.resolution = 300;
    } catch (e) {}
    return doc;
  }

  function _findInfoPath(doc, pathName) {
    var infoLayer = null;
    for (var i = 0; i < doc.layers.length; i++) {
      if (doc.layers[i].name.toLowerCase() === "info") {
        infoLayer = doc.layers[i];
        break;
      }
    }
    if (!infoLayer) throw new Error("템플릿에 'info' 레이어가 없습니다");
    var item = _deepFindByName(infoLayer, pathName);
    if (!item) throw new Error("info 레이어 안에 '" + pathName + "'가 없습니다");
    return item;
  }

  function _newDocForImage() {
    var preset = new DocumentPreset();
    preset.width = 1000;
    preset.height = 1000;
    preset.colorMode = DocumentColorSpace.RGB;
    preset.units = RulerUnits.Millimeters;
    return app.documents.addDocument("Art & Illustration", preset);
  }

  function _openSheetContext(templateFile, padXPt, padYPt) {
    var doc = _openTemplateDoc(templateFile);
    var bodyPath, headerRightText;
    try {
      bodyPath = _findInfoPath(doc, "body");
      headerRightText = _findInfoPath(doc, "header_right");
      // 이름이 같은 PathItem 이 먼저 잡히면 .contents 주입 단계에서 터짐 — 여기서 차단.
      if (headerRightText.typename !== "TextFrame") {
        throw new Error("info > header > header_right 가 TextFrame 이 아닙니다 (현재: " +
          headerRightText.typename + "). 템플릿에서 같은 이름의 다른 오브젝트를 제거하세요.");
      }
    } catch (eBorder) {
      try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eClose) {}
      return { doc: null, error: eBorder.message };
    }

    var gb = bodyPath.geometricBounds;
    var binW = (gb[2] - gb[0]) - 2 * padXPt;
    var binH = (gb[1] - gb[3]) - 2 * padYPt;
    if (binW <= 0 || binH <= 0) {
      try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eClose2) {}
      return { doc: null, error: "info > body 영역이 body padding 보다 작습니다." };
    }

    return {
      doc: doc, error: null, drawn: false,
      bodyPath: bodyPath, headerRightText: headerRightText,
      bL: gb[0], bT: gb[1], padXPt: padXPt, padYPt: padYPt, binW: binW, binH: binH
    };
  }

  function _deepFindByName(container, name) {
    if (container.pathItems) {
      for (var i = 0; i < container.pathItems.length; i++) {
        if (container.pathItems[i].name === name) return container.pathItems[i];
      }
    }
    if (container.compoundPathItems) {
      for (var j = 0; j < container.compoundPathItems.length; j++) {
        if (container.compoundPathItems[j].name === name) return container.compoundPathItems[j];
      }
    }
    if (container.textFrames) {
      for (var t = 0; t < container.textFrames.length; t++) {
        if (container.textFrames[t].name === name) return container.textFrames[t];
      }
    }
    if (container.groupItems) {
      for (var g = 0; g < container.groupItems.length; g++) {
        var found = _deepFindByName(container.groupItems[g], name);
        if (found) return found;
      }
    }
    if (container.layers) {
      for (var L = 0; L < container.layers.length; L++) {
        var foundL = _deepFindByName(container.layers[L], name);
        if (foundL) return foundL;
      }
    }
    return null;
  }

  function _deepFindFirstPath(container) {
    if (container.compoundPathItems && container.compoundPathItems.length > 0) {
      return container.compoundPathItems[0];
    }
    if (container.pathItems && container.pathItems.length > 0) {
      return container.pathItems[0];
    }
    if (container.groupItems) {
      for (var g = 0; g < container.groupItems.length; g++) {
        var found = _deepFindFirstPath(container.groupItems[g]);
        if (found) return found;
      }
    }
    if (container.layers) {
      for (var L = 0; L < container.layers.length; L++) {
        var foundL = _deepFindFirstPath(container.layers[L]);
        if (foundL) return foundL;
      }
    }
    return null;
  }

  function _findCutline(doc) {
    return _deepFindByName(doc, "Cutline")
        || _deepFindByName(doc, "CutPath")
        || _deepFindFirstPath(doc);
  }

  function _stripFills(item) {
    try {
      if (item.typename === "GroupItem") {
        for (var i = 0; i < item.pageItems.length; i++) _stripFills(item.pageItems[i]);
        return;
      }
      if (item.typename === "CompoundPathItem") {
        for (var j = 0; j < item.pathItems.length; j++) _stripFills(item.pathItems[j]);
        return;
      }
      if (item.typename === "PathItem") item.filled = false;
    } catch (e) {}
  }

  function _stripPSDPaths(group) {
    if (group.pathItems) {
      for (var i = group.pathItems.length - 1; i >= 0; i--) {
        try {
          if (!group.pathItems[i].clipping) group.pathItems[i].remove();
        } catch (e) {}
      }
    }
    if (group.compoundPathItems) {
      for (var j = group.compoundPathItems.length - 1; j >= 0; j--) {
        try { group.compoundPathItems[j].remove(); } catch (e2) {}
      }
    }
    if (group.groupItems) {
      for (var g = group.groupItems.length - 1; g >= 0; g--) {
        try { _stripPSDPaths(group.groupItems[g]); } catch (e3) {}
      }
    }
  }

  function _stripEmbeddedPSDPathsNear(layer, psdL, psdT, psdW, psdH) {
    try {
      for (var i = 0; i < layer.groupItems.length; i++) {
        var group = layer.groupItems[i];
        var b = group.geometricBounds;
        var w = b[2] - b[0];
        var h = b[1] - b[3];
        if (Math.abs(b[0] - psdL) < 1 &&
            Math.abs(b[1] - psdT) < 1 &&
            Math.abs(w - psdW) < 1 &&
            Math.abs(h - psdH) < 1) {
          _stripPSDPaths(group);
          return group;
        }
      }
    } catch (e) {}
    return null;
  }

  function _safeRedrawAndGC() {
    try { app.redraw(); } catch (eRedraw) {}
    try { $.gc(); } catch (eGc) {}
  }

  function _uniquePairsFromPlaced(placedItems) {
    var seen = {};
    var unique = [];
    for (var i = 0; i < placedItems.length; i++) {
      var pl = placedItems[i];
      if (!pl || !pl.payload) continue;
      if (pl.payload.isLetterBlock) continue;
      var key = pl.payload.base;
      if (seen[key]) continue;
      seen[key] = true;
      unique.push(pl.payload);
    }
    return unique;
  }

  function _ensureTraceStashLayer(sheetDoc) {
    for (var i = 0; i < sheetDoc.layers.length; i++) {
      if (sheetDoc.layers[i].name === "TraceStash") {
        sheetDoc.layers[i].visible = true;
        sheetDoc.layers[i].locked = false;
        return sheetDoc.layers[i];
      }
    }
    var layer = sheetDoc.layers.add();
    layer.name = "TraceStash";
    layer.visible = true;
    layer.locked = false;
    return layer;
  }

  function _cleanupTraceStash(sheetDoc) {
    for (var i = sheetDoc.layers.length - 1; i >= 0; i--) {
      if (sheetDoc.layers[i].name === "TraceStash") {
        try { sheetDoc.layers[i].locked = false; } catch (eLock) {}
        try { sheetDoc.layers[i].visible = true; } catch (eVis) {}
        try { sheetDoc.layers[i].remove(); } catch (eRm) {}
      }
    }
  }

  // ══ 칼선 디스크 캐시 (mixed.jsx 와 포맷·서명 동일 → .evcut 공유) ══════════════
  function _traceSignature() {
    var keys = ["threshold", "pathFidelity", "cornerFidelity", "minimumArea", "cornerAngle",
                "ignoreWhite", "snapCurveToLines"];
    var parts = [];
    for (var i = 0; i < keys.length; i++) parts.push(keys[i] + ":" + TRACE_OPTS[keys[i]]);
    return parts.join(",");
  }

  function _cutCacheFileFor(pair) {
    var uri = pair.sil.absoluteURI;
    var slash = uri.lastIndexOf("/");
    if (slash < 0) return null;
    var dir = uri.substring(0, slash);
    var fname = uri.substring(slash + 1).replace(/_sil\.png$/i, ".evcut");
    return new File(dir + "/" + CUT_CACHE_DIRNAME + "/" + fname);
  }

  function _cutCacheFingerprint(pair) {
    var size = -1, mtime = -1;
    try { size = pair.sil.length; } catch (eSz) {}
    try { mtime = Math.floor(pair.sil.modified.getTime() / 1000); } catch (eMt) {}
    return size + "," + mtime;
  }

  function _subpathsOf(item) {
    if (item.typename === "CompoundPathItem") {
      var out = [];
      for (var i = 0; i < item.pathItems.length; i++) out.push(item.pathItems[i]);
      return out;
    }
    return [item];
  }

  function _writeCutCache(pair, item, cutInfo) {
    var f = _cutCacheFileFor(pair);
    if (!f) return false;
    try {
      var dir = f.parent;
      if (!dir.exists) dir.create();
      var subs = _subpathsOf(item);
      var lines = [CUT_CACHE_FORMAT,
                   "sig=" + _traceSignature(),
                   "src=" + _cutCacheFingerprint(pair),
                   "info=" + cutInfo.relL + "," + cutInfo.relT + "," + cutInfo.relW + "," + cutInfo.relH];
      for (var s = 0; s < subs.length; s++) {
        var pts = subs[s].pathPoints;
        var chunk = [];
        for (var p = 0; p < pts.length; p++) {
          var pp = pts[p];
          var isCorner = (pp.pointType === PointType.CORNER) ? 1 : 0;
          chunk.push(pp.anchor[0].toFixed(4) + "," + pp.anchor[1].toFixed(4) + "," +
                     pp.leftDirection[0].toFixed(4) + "," + pp.leftDirection[1].toFixed(4) + "," +
                     pp.rightDirection[0].toFixed(4) + "," + pp.rightDirection[1].toFixed(4) + "," +
                     isCorner);
        }
        lines.push("S=" + (subs[s].closed ? 1 : 0) + "|" + chunk.join(";"));
      }
      f.encoding = "UTF-8";
      f.lineFeed = "Unix";
      if (!f.open("w")) return false;
      f.write(lines.join("\n"));
      f.close();
      return true;
    } catch (eW) {
      try { f.close(); } catch (eC) {}
      return false;
    }
  }

  function _readCutCache(pair) {
    var f = _cutCacheFileFor(pair);
    if (!f || !f.exists) return null;
    var text = null;
    try {
      f.encoding = "UTF-8";
      if (!f.open("r")) return null;
      text = f.read();
      f.close();
    } catch (eR) {
      try { f.close(); } catch (eC) {}
      return null;
    }
    if (!text) return null;
    var lines = text.split(/\r\n|\r|\n/);
    if (lines[0] !== CUT_CACHE_FORMAT) return null;

    var sig = null, src = null, info = null, subs = [];
    for (var i = 1; i < lines.length; i++) {
      var ln = lines[i];
      if (ln.substring(0, 4) === "sig=") { sig = ln.substring(4); continue; }
      if (ln.substring(0, 4) === "src=") { src = ln.substring(4); continue; }
      if (ln.substring(0, 5) === "info=") { info = ln.substring(5); continue; }
      if (ln.substring(0, 2) === "S=") {
        var bar = ln.indexOf("|");
        if (bar < 0) return null;
        var closed = (ln.substring(2, bar) === "1");
        var raw = ln.substring(bar + 1);
        if (raw.length === 0) return null;
        var chunks = raw.split(";");
        var pts = [];
        for (var c = 0; c < chunks.length; c++) {
          var n = chunks[c].split(",");
          if (n.length !== 7) return null;
          pts.push([parseFloat(n[0]), parseFloat(n[1]), parseFloat(n[2]), parseFloat(n[3]),
                    parseFloat(n[4]), parseFloat(n[5]), n[6] === "1"]);
        }
        subs.push({ closed: closed, pts: pts });
      }
    }
    if (sig !== _traceSignature()) return null;
    if (src !== _cutCacheFingerprint(pair)) return null;
    if (!info || subs.length === 0) return null;
    var iv = info.split(",");
    if (iv.length !== 4) return null;
    return {
      cutInfo: { relL: parseFloat(iv[0]), relT: parseFloat(iv[1]),
                 relW: parseFloat(iv[2]), relH: parseFloat(iv[3]) },
      subs: subs
    };
  }

  function _rebuildCutline(layer, data) {
    var host, made;
    if (data.subs.length > 1) {
      host = layer.compoundPathItems.add();
      made = host;
    } else {
      host = null;
      made = null;
    }
    for (var s = 0; s < data.subs.length; s++) {
      var sub = data.subs[s];
      var path = host ? host.pathItems.add() : layer.pathItems.add();
      if (!made) made = path;
      for (var p = 0; p < sub.pts.length; p++) {
        var v = sub.pts[p];
        var pp = path.pathPoints.add();
        pp.anchor = [v[0], v[1]];
        pp.leftDirection = [v[2], v[3]];
        pp.rightDirection = [v[4], v[5]];
        pp.pointType = v[6] ? PointType.CORNER : PointType.SMOOTH;
      }
      path.closed = sub.closed;
    }
    return made;
  }

  function _buildCutlineCache(sheetDoc, uniquePairs, cutSpot) {
    var failures = [];
    if (!uniquePairs || uniquePairs.length === 0) return failures;

    var stash = _ensureTraceStashLayer(sheetDoc);

    for (var i = 0; i < uniquePairs.length; i++) {
      var pair = uniquePairs[i];
      if (pair.cachedCutline && pair.cutInfo) continue;

      var hit = null;
      try { hit = _readCutCache(pair); } catch (eRC) { hit = null; }
      if (hit) {
        try {
          app.activeDocument = sheetDoc;
          sheetDoc.activeLayer = stash;
          var rebuilt = _rebuildCutline(stash, hit);
          _stripFills(rebuilt);
          _forceCutContourStroke(rebuilt, cutSpot);
          try { rebuilt.hidden = true; } catch (eHid) {}
          pair.cachedCutline = rebuilt;
          pair.cutInfo = hit.cutInfo;
          pair.cutCacheHit = true;
          sheetDoc.selection = null;
          continue;
        } catch (eReb) {
          try { sheetDoc.selection = null; } catch (eS2) {}
          pair.cachedCutline = null;
          pair.cutInfo = null;
        }
      }

      var tempDoc = null;
      var copied = false;
      var localCutInfo = null;
      try {
        tempDoc = _newDocForImage();
        _traceAndUnite(tempDoc, pair.sil);

        var ar = tempDoc.artboards[0].artboardRect;
        var pngW = ar[2] - ar[0];
        var pngH = ar[1] - ar[3];

        var cutline = _findCutline(tempDoc);
        if (!cutline) {
          throw new Error("trace 결과 path 없음");
        }

        _stripFills(cutline);
        var tempCutSpot = _ensureCutContour(tempDoc);
        _forceCutContourStroke(cutline, tempCutSpot);

        var b = cutline.geometricBounds;
        localCutInfo = {
          relL: b[0] / pngW,
          relT: (pngH - b[1]) / pngH,
          relW: (b[2] - b[0]) / pngW,
          relH: (b[1] - b[3]) / pngH
        };

        tempDoc.selection = null;
        cutline.selected = true;
        app.copy();
        copied = true;
      } catch (eTrace) {
        failures.push({
          base: pair.base,
          error: (eTrace && eTrace.message) ? eTrace.message : String(eTrace)
        });
      } finally {
        if (tempDoc) {
          try { tempDoc.close(SaveOptions.DONOTSAVECHANGES); } catch (eC) {}
        }
        _safeRedrawAndGC();
      }

      if (!copied || !localCutInfo) continue;

      try {
        app.activeDocument = sheetDoc;
        sheetDoc.activeLayer = stash;
        sheetDoc.selection = null;
        app.paste();

        var pasted = sheetDoc.selection;
        if (!pasted || pasted.length === 0) {
          throw new Error("paste 결과 비어있음");
        }
        var cached = pasted[0];
        try { cached.hidden = true; } catch (eHide) {}
        _forceCutContourStroke(cached, cutSpot);

        pair.cachedCutline = cached;
        pair.cutInfo = localCutInfo;
        pair.cutCacheHit = false;
        try { _writeCutCache(pair, cached, localCutInfo); } catch (eWC) {}
        sheetDoc.selection = null;
      } catch (ePaste) {
        failures.push({
          base: pair.base,
          error: "cache stash 실패: " + ((ePaste && ePaste.message) ? ePaste.message : String(ePaste))
        });
      }
    }

    return failures;
  }

  function _ensureArtMaster(sheetDoc, pair) {
    if (pair.cachedArtGroup) return pair.cachedArtGroup;
    var stash = _ensureTraceStashLayer(sheetDoc);
    app.activeDocument = sheetDoc;
    sheetDoc.activeLayer = stash;
    var placed = stash.placedItems.add();
    placed.file = pair.psd;
    var mL = placed.left, mT = placed.top, mW = placed.width, mH = placed.height;
    placed.embed();
    var master = _stripEmbeddedPSDPathsNear(stash, mL, mT, mW, mH);
    if (!master) {
      throw new Error("embed master 그룹을 찾지 못함 (" + pair.base + ")");
    }
    try {
      pair.cachedSymbol = sheetDoc.symbols.add(master);
    } catch (eSym) {
      pair.cachedSymbol = null;
      pair.symbolError = (eSym && eSym.message) ? eSym.message : String(eSym);
    }
    try { master.hidden = true; } catch (eHide) {}
    pair.cachedArtGroup = master;
    return master;
  }

  function _placePhotoSticker(sheetDoc, pair, x, y, cellWPt, cellHPt, cutMarginPt, printLayer, kissLayer, cutSpot, rotated) {
    try { sheetDoc.selection = null; } catch (eSel) {}

    var artX = x + cutMarginPt;
    var artY = y - cutMarginPt;
    var artW = cellWPt - 2 * cutMarginPt;
    var artH = cellHPt - 2 * cutMarginPt;
    if (artW <= 0 || artH <= 0) {
      throw new Error("칼선 여백이 스티커 크기보다 큽니다");
    }

    if (!pair.cachedCutline || !pair.cutInfo) {
      throw new Error("cutline cache 없음 (" + pair.base + ")");
    }

    var master = _ensureArtMaster(sheetDoc, pair);

    app.activeDocument = sheetDoc;
    sheetDoc.activeLayer = printLayer;
    var fitW = rotated ? artH : artW;
    var fitH = rotated ? artW : artH;
    var embG;
    if (pair.cachedSymbol) {
      embG = printLayer.symbolItems.add(pair.cachedSymbol);
    } else {
      embG = master.duplicate(printLayer, ElementPlacement.PLACEATBEGINNING);
    }
    try { embG.hidden = false; } catch (eShow0) {}
    var gb = embG.geometricBounds;
    var gw = gb[2] - gb[0];
    var gh = gb[1] - gb[3];
    var ratio = Math.min(fitW / gw, fitH / gh);
    embG.resize(ratio * 100, ratio * 100);
    gb = embG.geometricBounds;
    var psdW = gb[2] - gb[0];
    var psdH = gb[1] - gb[3];
    var ccx = artX + artW / 2;
    var ccy = artY - artH / 2;
    embG.left = ccx - psdW / 2;
    embG.top = ccy + psdH / 2;
    var psdL = embG.left;
    var psdT = embG.top;

    var cutInfo = pair.cutInfo;
    sheetDoc.activeLayer = kissLayer;
    var dup = pair.cachedCutline.duplicate(kissLayer, ElementPlacement.PLACEATBEGINNING);
    try { dup.hidden = false; } catch (eShow) {}

    var freshCutSpot = _ensureCutContour(sheetDoc);

    var targetW = cutInfo.relW * psdW;
    var targetH = cutInfo.relH * psdH;
    var nb = dup.geometricBounds;
    var nw = nb[2] - nb[0];
    var nh = nb[1] - nb[3];
    if (nw > 0 && nh > 0) {
      dup.resize((targetW / nw) * 100, (targetH / nh) * 100);
    }
    dup.left = psdL + cutInfo.relL * psdW;
    dup.top = psdT - cutInfo.relT * psdH;
    _forceCutContourStroke(dup, freshCutSpot);

    if (rotated) {
      var rmat = app.concatenateMatrix(
        app.concatenateMatrix(app.getTranslationMatrix(-ccx, -ccy), app.getRotationMatrix(90)),
        app.getTranslationMatrix(ccx, ccy)
      );
      embG.transform(rmat, true, true, true, true, false, Transformation.DOCUMENTORIGIN);
      dup.transform(rmat, true, true, true, true, false, Transformation.DOCUMENTORIGIN);
    }

    sheetDoc.selection = null;
    try { $.gc(); } catch (eGc) {}
    return { emb: embG, cut: dup };
  }

  function _traceAndUnite(doc, silFile) {
    var placed = doc.layers[0].placedItems.add();
    placed.file = silFile;
    placed.left = 0;
    placed.top = placed.height;

    doc.artboards[0].artboardRect = [0, placed.height, placed.width, 0];

    var trace = placed.trace();
    var opts = trace.tracing.tracingOptions;
    try { opts.loadFromPreset("Silhouettes"); } catch (ePreset) {}

    opts.tracingMode = TracingModeType.TRACINGMODEBLACKANDWHITE;
    opts.tracingMethod = TracingMethodType.TRACINGMETHODABUTTING;
    opts.threshold = TRACE_OPTS.threshold;
    opts.pathFidelity = TRACE_OPTS.pathFidelity;
    opts.cornerFidelity = TRACE_OPTS.cornerFidelity;
    opts.minimumArea = TRACE_OPTS.minimumArea;
    opts.cornerAngle = TRACE_OPTS.cornerAngle;
    opts.fills = true;
    opts.strokes = false;
    opts.snapCurveToLines = TRACE_OPTS.snapCurveToLines;
    opts.ignoreWhite = TRACE_OPTS.ignoreWhite;

    trace.tracing.expandTracing();

    app.executeMenuCommand("deselectall");
    app.executeMenuCommand("selectall");
    app.executeMenuCommand("ungroup");
    app.executeMenuCommand("selectall");
    app.executeMenuCommand("Live Pathfinder Add");
    app.executeMenuCommand("expandStyle");

    // 칼선 = 가장 큰 조각. selection[0] 에 이름을 붙이면 떨어진 얼룩이 칼선이 될 수 있다 (_largestTraceShape).
    var cutShape = _largestTraceShape(doc.selection);
    if (cutShape) {
      try { cutShape.name = "Cutline"; } catch (eName) {}
    }

    doc.layers[0].name = "KissCut";
    app.executeMenuCommand("deselectall");
  }

  // 트레이스 결과 중 칼선으로 쓸 조각 = 박스 면적이 가장 큰 PathItem · CompoundPathItem (그룹 안까지 본다).
  // 실루엣에 몸과 떨어진 얼룩이 있으면 위 합치기 뒤에도 조각이 여럿 남는다 — 예전엔 selection[0] 을 칼선으로 써서
  // 얼룩이 칼선이 됐다 (2026-09-22 이준_02_MED: 30×24px 얼룩 = 사진 폭의 3%). 작은 조각은 칼선에서 빠지고,
  // 사진 속 구멍은 CompoundPathItem 안에 있으니 그대로 남는다. mixed.jsx 와 같은 코드 (.evcut 공유).
  function _largestTraceShape(items) {
    var best = null, bestA = -1, stack = [], it, b, a, i, j;
    if (!items) return null;
    for (i = 0; i < items.length; i++) stack.push(items[i]);
    while (stack.length > 0) {
      it = stack.pop();
      if (it.typename === "GroupItem") {
        for (j = 0; j < it.pageItems.length; j++) stack.push(it.pageItems[j]);
        continue;
      }
      if (it.typename !== "PathItem" && it.typename !== "CompoundPathItem") continue;
      try { b = it.geometricBounds; } catch (eB) { continue; }
      a = (b[2] - b[0]) * (b[1] - b[3]);
      if (a > bestA) { bestA = a; best = it; }
    }
    return best;
  }

  function _ensureCutContour(doc) {
    var spot;
    try {
      spot = doc.spots.getByName("CutContour");
    } catch (e) {
      spot = doc.spots.add();
      spot.name = "CutContour";
      spot.colorType = ColorModel.SPOT;
      var cmyk = new CMYKColor();
      cmyk.cyan = 0; cmyk.magenta = 100; cmyk.yellow = 0; cmyk.black = 0;
      spot.color = cmyk;
    }
    var sc = new SpotColor();
    sc.spot = spot;
    sc.tint = 100;
    return sc;
  }

  function _forceCutContourStroke(item, cutSpot) {
    try {
      if (item.typename === "GroupItem") {
        for (var i = 0; i < item.pageItems.length; i++) {
          _forceCutContourStroke(item.pageItems[i], cutSpot);
        }
        return;
      }
      if (item.typename === "CompoundPathItem") {
        for (var j = 0; j < item.pathItems.length; j++) {
          _forceCutContourStroke(item.pathItems[j], cutSpot);
        }
        return;
      }
      if (item.typename === "PathItem") {
        item.filled = false;
        item.stroked = true;
        item.strokeColor = cutSpot;
        item.strokeWidth = 0.25;
      }
    } catch (e) {}
  }

  // macOS Finder/paste 로 들어온 NFD 자모를 NFC 음절로 합성. ES3 의 String.normalize 부재 대체.
  function _nfcHangul(s) {
    if (!s) return s;
    var out = "";
    var i = 0;
    while (i < s.length) {
      var L = s.charCodeAt(i);
      if (L >= 0x1100 && L <= 0x1112 && i + 1 < s.length) {
        var V = s.charCodeAt(i + 1);
        if (V >= 0x1161 && V <= 0x1175) {
          var Tidx = 0;
          var step = 2;
          if (i + 2 < s.length) {
            var T = s.charCodeAt(i + 2);
            if (T >= 0x11A8 && T <= 0x11C2) { Tidx = T - 0x11A7; step = 3; }
          }
          out += String.fromCharCode(0xAC00 + ((L - 0x1100) * 21 + (V - 0x1161)) * 28 + Tidx);
          i += step;
          continue;
        }
      }
      out += s.charAt(i);
      i++;
    }
    return out;
  }

  function _resolveHangulFont() {
    var candidates = ["TTOmniGothicL", "AppleSDGothicNeo-Bold", "AppleSDGothicNeo-SemiBold", "AppleGothic"];
    for (var i = 0; i < candidates.length; i++) {
      try { return app.textFonts.getByName(candidates[i]); } catch (eFont) {}
    }
    return null;
  }

  function _applyHangulFontOverride(textFrame, hangulFont) {
    if (!hangulFont) return;
    var s = textFrame.contents;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if ((c >= 0xAC00 && c <= 0xD7AF) || (c >= 0x1100 && c <= 0x11FF) || (c >= 0x3130 && c <= 0x318F)) {
        try { textFrame.textRange.characters[i].textFont = hangulFont; } catch (eChar) {}
      }
    }
  }

  // 25.4mm → "1in", 31.75mm → "1.25in", 12.7mm → "0.5in"
  function _inchStr(mm) {
    var inch = mm / 25.4;
    return inch.toFixed(2).replace(/\.?0+$/, "") + "in";
  }

  function _resolveOutputFolder(srcFolder) {
    var srcName = decodeURIComponent(srcFolder.name);
    if (srcName === "02_cutout") {
      var out = new Folder(srcFolder.parent.fsName + "/03_output");
      if (!out.exists) out.create();
      return out;
    }
    return srcFolder;
  }

  // 저장 직전에 템플릿 디자인 레이어(info — 헤더·푸터·body)를 잠근다 (2026-12-03 사용자 "info layer 가 unlock 되어 있는데 lock 해서 받자").
  // 시트를 다듬다가 헤더·푸터를 건드리지 않게. 스크립트가 info 안을 고치는 일(헤더 글자 주입)은 저장 전에 다 끝난다.
  function _lockInfoLayer(targetDoc) {
    var i;
    for (i = 0; i < targetDoc.layers.length; i++) {
      if (targetDoc.layers[i].name.toLowerCase() === "info") targetDoc.layers[i].locked = true;
    }
  }

  function _saveAi(targetDoc, file) {
    var aiOpts = new IllustratorSaveOptions();
    aiOpts.compatibility = Compatibility.ILLUSTRATOR24;
    aiOpts.pdfCompatible = false;
    aiOpts.embedICCProfile = true;
    _lockInfoLayer(targetDoc);
    targetDoc.saveAs(file, aiOpts);
  }

  function _trim(s) {
    return String(s).replace(/^\s+|\s+$/g, "");
  }

  function _todayIso() {
    var d = new Date();
    return d.getFullYear() + "-" + _pad2(d.getMonth() + 1) + "-" + _pad2(d.getDate());
  }

  function _timestamp() {
    var n = new Date();
    return n.getFullYear() +
           _pad2(n.getMonth() + 1) +
           _pad2(n.getDate()) + "_" +
           _pad2(n.getHours()) +
           _pad2(n.getMinutes()) +
           _pad2(n.getSeconds());
  }

  function _pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

})();
