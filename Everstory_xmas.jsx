// ═══════════════════════════════════════════════════════════════
//  Everstory Christmas 시트 (크리스마스 디자인 × 여러 장)
//
//  디자인 1 = 하트 이름 스티커 (2026-10-06 사용자 참고 이미지 1번):
//   빨간 하트 + 머리만 오린 얼굴 누끼 + 아래에 이름을 살짝 둥글게(∪) + 흰 테두리 칼선.
//  디자인 2 = MERRY CHRISTMAS (2026-10-07 참고 이미지 2번 — 서체 대체 시안은 10-06 기각, ChatGPT 레터링·모자 그림으로 재도전):
//   MERRY CHRISTMAS 레터링 + 얼굴 누끼 + 실사 산타 모자 + 처진 곡선 리본 이름 + 크림 바탕 + 흰 테두리 칼선.
//   매 장 같은 부분은 templates/xmas_merry_art_v1.ai 의 그룹 XM_FRAME (scripts/art_library/build_xmas_merry.jsx).
//  디자인 3 = 오벌 배지 (2026-10-07 참고 이미지 3번):
//   크림 타원 + 레드 이중 링 + "Merry"(손글씨) "Christmas"(세리프) + 얼굴 누끼 + 아래 원호 문구 + 흰 테두리 칼선.
//  디자인 4~6 = 사진 카드 A·C·D (2026-10-07 사용자 시안 — 줄무늬·원본 사진 카드를 누끼 카드로 발전시킨 두 번째 시안):
//   A 카드(크림 + 청록 테두리 + 이름 띠) · C 버건디 카드(띄운 대문자) ·
//   D 누끼 + 이름 판(칼선 = _sil 윤곽 + 판). 윗몸·전신 누끼도 된다 — 머리 띠 폭을 맞추고 아래는 창·판이 자른다.
//   B 오벌 액자(분홍 + 원호 Merry Christmas)는 2026-10-13 사용자 결정으로 뺐다.
//  디자인 7~9 = 큰 글자 MERRY CHRISTMAS (2026-11-05 사용자 참고 4장 중 1~3번 — 4번 아치는 사용자가 뺐다):
//   정사각 크림 카드 + 세로로 긴 MERRY(사진 뒤) · CHRISTMAS(사진 앞) + 누끼. 7 빨강 글자 · 8 빨강 상자 + 크림 굵은 글자 ·
//   9 크림 글자 + 빨강 외곽선. 이름 없음. 몸은 CHRISTMAS 쪽에서 바탕색으로 사라진다(그라데이션). 칼선 = 카드 바깥.
//  디자인 10 = 산타 (2026-11-06 사용자 SVG 2개 — 얼굴 없는 산타 몸 + 산타 모자):
//   얼굴 누끼를 몸 칼라 위에 앉히고 모자를 씌운다. 이름 없음. 칼선 = 몸·모자·얼굴 윤곽 + 흰 테두리. 사이즈 = 칼선 높이.
//  디자인 11 = 장면 (2026-11-12 사용자 SVG — 크림 바탕 · 왼쪽 위 MERRY CHRISTMAS · 왼쪽 아래 트리·선물·눈사람):
//   비어 있는 오른쪽에 윗몸 누끼를 크게 (머리 폭 = 카드 38% · 머리 위 = 20%, 시안 확정). 몸 아래는 카드 끝이 자른다.
//   글자(11-13 SVG 의 1.045배 — 가운데 고정) · 그림 모두 사진 앞 (11-13 사용자 "겹치면 사진이 제일 뒤") = templates/xmas_scene_art_v1.ai. 이름 없음. 정사각 카드, 칼선 = 카드 바깥. 2″ 6장.
//   11-13 사진 왼쪽 판 — 사진마다 좌우를 고른다 (보드 사진 칸 · 대화창은 시트 전체). 단순 거울이 아니라 사용자 참고 이미지 배치:
//   글자 = 오른쪽 판과 같은 1.045배 묶음 오른쪽 정렬·같은 높이(11-13) · 트리·눈사람 0.88배 오른쪽 아래(안 뒤집음) · 사람은 더 크고 높게 (머리 폭 42% · 머리 위 12%).
//   11-13 눈 바닥 — 눈사람이 떠 보여서 (SVG 의 눈이 바탕과 같은 크림색) 보드에서 고른다: 없음 · 그림 밑 둔덕 · 카드 아래 전체,
//   흰 눈만 (SCENE_SNOWS, 기본 둔덕). 사진 앞에 깔고 카드 모양으로 자른다.
//  디자인 12 = 리스 (2026-11-14 사용자 SVG "Festive Green Striped Wreath" + 참고 이미지 — 리스 안 원에 아이 사진):
//   초록 사선 줄무늬 리스 + 빨간 리본 + 아래 MERRY(빨강) CHRISTMAS(초록) — 사용자 "MERRY 는 빨간색 크리스마스는 초록색".
//   리스 안 원에 누끼 (원 바탕 = 참고 사진 바탕색), 원이 자른다. 그림은 전부 사진 앞 = templates/xmas_wreath_art_v1.ai. 이름 없음.
//   정사각 카드, 칼선 = 카드 바깥. 2″ 6장.
//  디자인 13 = 홀리데이 카드 (2026-11-19 사용자 SVG "holiday card no photo" — 청록 세로 카드 · 위 MERRY CHRISTMAS + Warm Holiday Wishes ·
//   가운데 머리 없는 만세 산타 몸 + 반짝 선 · 아래 "With love," + 이름): 사용자 "얼굴 누끼나 목까지 누끼를 딴 사진을 여기에 더할 수 있게".
//   **11-21 사용자 "산타에 얼굴 붙이는 작업은 빼고 … 포토샵에서 산타를 만든 다음에 일러스트에선 산타 빼고 나머지만"** —
//   스크립트는 산타 몸을 그리지 않고 얼굴을 칼라에 맞추지도 않는다. 사진 = 포토샵에서 합친 산타(몸 + 얼굴 + 모자 …) 누끼 통째 —
//   원래 산타 자리(가운데 무대)에 맞춰 넣는다. 스크립트는 카드·글자·반짝 선·With love + 이름·칼선만. (HOLIDAY.santaInPhoto)
//   예전 방식(스크립트가 몸을 그리고 얼굴 누끼를 칼라 위에 — 얼굴이 산타 몸 앞, 11-20)은 코드·실측값만 남았다.
//   글자·반짝 선은 사진 앞 그대로. 그림 = templates/xmas_holiday_art_v1.ai.
//   이름 = 고객 이름으로 다시 쓴다 (비우면 "With love," 줄도 뺀다). 세로 카드(폭 × 1.25), 칼선 = 카드 바깥. 1.75″ 9장.
//  template_cutout_v2.ait (운영 v2 브랜드 템플릿) 위에 02_cutout 페어(_clean.psd + _sil.png)를
//  앉혀 A5 한 시트에 균일 격자로 깐다. 고른 사진이 칸마다 돌아가며 들어간다.
//
//  플로우: 02_cutout 폴더(주문 보드가 넘기거나 직접 선택) → 대화창(또는 보드 OPTS) →
//  시트 생성 → info > header > header_right 주입 → 03_output/{ts}_XMAS_{디자인 key — HEART · MERRY · … · HOLIDAY}_{inch}in_sheet01.ai 저장.
//
//  하트 한 장 (z-order 위→아래):
//    ① 이름 (pathText, ∪ 원호 위 — 편집 가능, 아웃라인 안 함)
//    ② 얼굴 클립 그룹 [clip(하트) · 누끼 사진]
//    ③ 하트 (팔레트 bg)
//    ④ 판 — 흰 테두리면 하트를 칼선까지 띄운 흰 판, 블리드면 하트 색으로 칼선 밖 1mm 까지
//    칼선 (KissCut, CutContour) = 흰 테두리 바깥선 · 블리드면 하트 윤곽
//
//  MERRY 한 장 = XM_FRAME 복제 그룹 (z-order 위→아래) — 흰 테두리만 (그림에 들어 있다):
//    ① 이름 (point text, DM Serif Display, 첫 글자만 대문자 — 편집 가능)
//    ② XM_RIBBON (처진 곡선 리본 — 테두리까지 채운 도형)
//    ③ 얼굴·모자 클립 그룹 [clip(크림) · 모자(PNG) · 누끼 사진] — 레터링 앞, 리본 뒤
//    ④ XM_LETTERING · XM_CREAM · XM_WHITE
//    칼선 (KissCut, CutContour) = XM_CUT (흰 테두리 바깥)
//
//  오벌 한 장 (z-order 위→아래) — 흰 테두리만 (바깥 링이 0.5mm 남짓이라 블리드면 칼선이 밀릴 때 링이 깎인다):
//    ① 아래 문구 (pathText, 원호 위) · "Christmas" · "Merry" (point text — 편집 가능, 아웃라인 안 함)
//    ② 얼굴 클립 그룹 [clip(안쪽 크림 타원) · 누끼 사진]
//    ③ 타원 4겹 — 레드(바깥 링) → 크림 → 레드(안쪽 링) → 크림. 선(stroke) 대신 채운 타원을 겹친다
//    ④ 흰 판 (칼선 크기 타원)
//    칼선 (KissCut, CutContour) = 흰 테두리 바깥 타원
//
//  수치는 전부 참고 이미지 실측이다 (되돌리거나 "예쁜 숫자"로 반올림하지 말 것):
//   · 하트 = 좌우 대칭 베지어 6점, 참고 실루엣과 IoU 0.993 (오목점 깊이는 실측 0.135h 로 고정)
//   · 얼굴 상자 = 하트 폭 61% × 높이 59% — 피사체 bbox(_sil) 를 통째로 담고 가운데
//   · 이름 = ∪ 원호(반지름 0.65W, 기준선 가장 낮은 점 0.832W), 대문자 높이 0.0517W, 넓은 자간.
//     처음(ROUND 1)에 잰 0.0711W 는 곡선으로 퍼진 세로 폭까지 잰 실수라 37% 컸다.
//   · 이름 서체 = Sofia Pro Soft (2026-10-06 사용자 선택, Adobe Fonts — Illustrator 에 켜져 있어야 한다)
//   · 오벌 = 타원 세로/가로 1.2608 (적합 오차 ±0.6%), 링·글자 위치·아래 문구 원호 — OVAL 표 주석 참고.
//     아래 문구는 타원이 아니라 원호 위에 있다 (가운데는 링에서 멀고 양끝은 가까워짐, 원 적합 오차 0.3px).
//
//  함정 (기존 스크립트에서 실측 — 되돌리지 말 것):
//   · var 테이블은 호이스팅 안 됨. 메인 플로우보다 위에 둘 것.
//   · 여러 줄에 걸친 중첩 삼항 연산자 금지 — ExtendScript 에서 틀린 분기가 실행된다. if/else 로.
//   · embed() 후 placedItem 핸들은 무효 — bounds 매칭으로 재탐색.
//   · 베지어 점은 전부 CORNER — SMOOTH 는 핸들을 일직선으로 강제해 모양이 바뀐다.
//   · 자동 실행 중 Illustrator 자체 경고 창(색상 프로파일 등)이 뜨면 통째로 멈춘다 → DONTDISPLAYALERTS 가드.
//
//  사용: File → Scripts → Other Script → Everstory_xmas.jsx (주문 보드 '구성' → 스크립트 Christmas 로도 실행)
// ═══════════════════════════════════════════════════════════════

// #target illustrator

(function () {
  "use strict";

  var SCRIPT_VARIANT = "christmas v1";
  var SCRIPT_TITLE = "Everstory Christmas Sheet (" + SCRIPT_VARIANT + ")";
  var MM_TO_PT = 2.834645;
  var TEMPLATE_NAME = "template_cutout_v2.ait";

  // ── 시트 (Everstory_ring.jsx 와 같은 운영 상수) ─────────────────
  var BODY_PADDING_X_MM = 0;
  var BODY_PADDING_Y_MM = 1.5;
  var GAP_DEFAULT_MM = 1.5;

  // ── 디자인 — 다음 디자인은 이 표에 한 줄 + _buildSheet 의 compose 분기 ──
  //   size = 디자인을 고르면 맞춰지는 사이즈 (SIZE_MM 번호). 오벌은 세로로 길어 시트에 9장(3×3) 아니면 4장(2×2)만
  //   들어간다 — 1.75″ 가 9장이 들어가는 가장 큰 크기 근처 (2026-10-07 시안 계산).
  //   noName = 이름을 안 쓴다 (칸을 끈다) · optName = 이름을 써도 되고 비워도 된다 (홀리데이 카드 — 비우면 With love 줄이 빠진다).
  var DESIGNS = [
    { key: "HEART", label: "하트 — 얼굴 + 곡선 이름 (참고 1번)", size: 2 },
    { key: "MERRY", label: "MERRY CHRISTMAS — 레터링 + 산타 모자 + 리본 이름 (참고 2번)", size: 2 },
    { key: "OVAL",  label: "오벌 — Merry Christmas + 얼굴 + 곡선 문구 (참고 3번)", size: 1 },
    { key: "CARD",  label: "카드 — Merry Christmas + 사진 + 청록 이름 띠 (사진 카드 A)", size: 0 },
    { key: "SQUARE", label: "버건디 카드 — MERRY CHRISTMAS + 사진 + 이름 (사진 카드 C)", size: 1 },
    { key: "DIECUT", label: "누끼 + 이름 판 — 사진 윤곽 칼선 (사진 카드 D)", size: 1 },
    { key: "BIGTYPE", label: "큰 글자 — 빨강 MERRY CHRISTMAS + 사진 (11-05 참고 1번)", size: 1, noName: true },
    { key: "REDBOX",  label: "큰 글자 — 빨강 상자 + 크림 글자 (11-05 참고 2번)", size: 1, noName: true },
    { key: "OUTLINE", label: "큰 글자 — 빨강 외곽선 글자 (11-05 참고 3번)", size: 1, noName: true },
    { key: "SANTA",   label: "산타 — 얼굴 누끼 + 산타 몸·모자 (11-06 사용자 SVG)", size: 2, noName: true, tall: true },
    { key: "SCENE",   label: "장면 — 트리·눈사람 + 큰 윗몸 (사진 오른쪽·왼쪽, 11-12 사용자 SVG)", size: 2, noName: true },
    { key: "WREATH",  label: "리스 — 줄무늬 리스 + 원 사진 + MERRY 빨강·CHRISTMAS 초록 (11-14 사용자 SVG)", size: 2, noName: true },
    { key: "HOLIDAY", label: "홀리데이 카드 — 청록 카드 + 포토샵에서 만든 산타 + With love 이름 (11-19 사용자 SVG)", size: 1, optName: true }
  ];
  var DESIGN_DEFAULT = 0;

  // ── 사이즈 = 칼선 폭 (링 배지와 같은 기준). 칼선 높이는 디자인이 정한다 (하트 ≈ 폭, 오벌 = 타원 1.26배 + 테두리) ──
  //   흰 테두리 시트 장수: 하트 1.5″ 12 · 1.75″ 9 · 2″ 6 · 2.5″ 4  /  MERRY 같음  /  오벌 1.5″ 9 · 1.75″ 9 · 2″ 4 · 2.5″ 4
  var SIZE_OPTIONS = ["1.5\" / 38mm", "1.75\" / 44mm", "2\" / 51mm", "2.5\" / 64mm"];
  var SIZE_MM      = [38.1, 44.45, 50.8, 63.5];
  var SIZE_DEFAULT = 2;

  // ── 하트 — 폭 1 정규화 · y 아래로 · 오른쪽 절반 3세그먼트 (오목점 N → 봉우리 P → 옆 E → 꼭지 T) ──
  // a·b 는 각 세그먼트 핸들 길이. 왼쪽 절반은 x = 1 − x 거울. 참고 실루엣 IoU 0.993 (2026-10-06 피팅값).
  var HEART = { n: 0.1295, pkx: 0.7414, a1: 0.07, b1: 0.09, a2: 0.11, a3: 0.165, ey: 0.3315, b3: 0.1881, b4: 0.1775, a5: 0.3169, b5: 0.1663, h: 0.9591 };
  // 칼선·흰 테두리(오프셋) — 세그먼트마다 이만큼 점을 찍어 접선 방향 핸들로 잇는다 (하트 하나 노드 ≈ 6×이 값)
  var OFFSET_SAMPLES = 8;

  // ── 얼굴 상자 (하트 폭 단위, 하트 위 = 0) — 피사체 bbox 를 통째로 담고 가운데 ──
  var FACE_BOX = { top: 0.149, bottom: 0.743, maxW: 0.61 };

  // ── 이름 — ∪ 원호 위 (원 중심이 위, 글자 위쪽이 얼굴 쪽) ─────────────
  //   low = 기준선 가장 낮은 점 · r = 원호 반지름 · cap = 대문자 높이 (전부 하트 폭 단위)
  //   maxLen = 이름이 차지해도 되는 길이. 넘치면 자간(원래의 trackMinK 까지) → 장평(minHScale %까지) → 크기 순으로 줄인다
  //   minCapMm = 대문자 높이 하한 — 1.5″ 는 비율대로면 1.8mm 라 링 배지 하한(2mm)까지 키운다
  var NAME_ARC = { low: 0.832, r: 0.65, cap: 0.0517, maxLen: 0.36, minCapMm: 2.0, trackMinK: 0.3, minHScale: 85 };
  // 이름 서체 — 위에서부터 있는 것을 쓴다. cap = 대문자 높이/em, track = 원본과 같은 폭이 되는 자간 (1/1000 em,
  // "OLIVIA" 잉크 폭 = 대문자 높이 × 5.42 — 참고 이미지 130/24px). Medium = 사용자 선택, Bold 로 바꾸려면 순서만 바꾼다.
  var NAME_FONTS = [
    { name: "Sofia Pro Soft Medium", ps: "SofiaProSoftMedium", cap: 0.699, track: 166 },
    { name: "Sofia Pro Soft Bold",   ps: "SofiaProSoftBold",   cap: 0.699, track: 153 },
    { name: "Nunito Bold",           ps: "Nunito-Bold",        cap: 0.721, track: 123 }
  ];
  var LEGIBILITY_MIN_PT = 5;   // 이보다 작아지면 경고

  // ── 색 — bg = 하트, ink = 이름 ───────────────────────────────
  // 레드는 참고 이미지 실측. 파인·크림은 링 크리스마스의 교훈(채도 말고 명도를 낮춘 레드·그린)대로.
  var PALETTE = [
    { name: "red",   bg: "B34848", ink: "F8F3E4", line: "6E2626" },
    { name: "pine",  bg: "2E5339", ink: "F3EAD3", line: "16291C" },
    { name: "cream", bg: "F3EAD3", ink: "B34848", line: "B34848" }
  ];
  // 체크 = 실제 원단 이미지(templates/, 1254px · 약 5칸 반복)를 하트 하나에 한 장 통째로 — 2″ 약 627ppi (2026-10-20).
  //   이어 붙이는 타일이 아니다(가장자리가 안 맞는다) — 하트보다 커지는 일이 없게 한 장으로만 쓴다.
  //   bg = 블리드 판·미리보기 대체 색 · ink = 이름 · edge = 이름 바깥 크림 테두리 (체크 위에서 이름이 묻히지 않게)
  var GINGHAM = [
    { name: "gingham-red",   img: "xmas_gingham_red_v1.png",   bg: "F7C2C0", ink: "C7353A", edge: "FFF6E3", line: "C7353A" },
    { name: "gingham-green", img: "xmas_gingham_green_v1.png", bg: "C9D5C6", ink: "4A6F52", edge: "FFF8E8", line: "4A6F52" }
  ];
  var GINGHAM_IMG_K = 1.02;    // 이미지 한 변 = 하트(또는 블리드 판) 폭 × 이 값 — 가장자리 흰 줄 방지
  var NAME_EDGE_K = 0.22;      // 이름 크림 테두리 두께 = 글자 크기 × 이 값 (뒤에 깐 복제본의 선)
  // 믹스 = (행 + 열) 으로 한 칸씩 밀어 대각선으로 섞는다 — 칸 순서대로만 돌리면 3열 시트에서 열마다 한 색이 된다 (10-06 실측)
  var COLOR_MODE_OPTIONS = ["레드 한 색 (참고 이미지)", "믹스 — 레드·파인·크림 칸마다",
    "체크 레드 — 원단 이미지", "체크 그린 — 원단 이미지", "체크 믹스 — 레드·그린 칸마다"];
  var COLOR_MODE_DEFAULT = 0;

  // ── 사진 테두리 (하트, 2026-10-20) — 누끼 윤곽(_sil)을 바깥으로 키운 판을 사진 뒤에 깐다. 하트로 같이 잘린다 ──
  //   fill = 판 색 (없음 = 테두리 없음) · line = 판 바깥 진한 선 두께 mm (색 = 하트 색표의 line). 칼선은 그대로 하트.
  //   두께는 따로 고른다 (PHOTO_EDGE_MM) — 1mm 는 2″ 에서 굵어 보여 0.5mm 부터 (10-20 사용자).
  //   key 는 보드 폼·만들기 값 — 이름을 바꾸면 보드가 모르는 값이 된다
  var PHOTO_EDGES = [
    { key: "NONE",       label: "없음" },
    { key: "WHITE",      label: "흰 테두리",       fill: "FFFFFF" },
    { key: "CREAM",      label: "크림 테두리",     fill: "FFF6E3" },
    { key: "WHITE_LINE", label: "흰 테두리 + 선",  fill: "FFFFFF", line: 0.3 }
  ];
  var PHOTO_EDGE_DEFAULT = 0;
  var PHOTO_EDGE_MM = [0.5, 0.75, 1];
  var PHOTO_EDGE_MM_DEFAULT = 0;
  // 다듬기 = 테두리를 (두께 + mm) 만큼 키웠다가 mm 만큼 줄인다 — 팔·손가락 사이처럼 안으로 파인 홈이 메워지고 둥글어진다.
  //   Illustrator Smooth 메뉴는 스크립트 API 가 없고 창이 떠서 대신 쓴다 (10-20). 두께는 그대로.
  var PHOTO_EDGE_SMOOTH = [
    { key: "NONE",   label: "다듬기 없음", mm: 0 },
    { key: "SOFT",   label: "약하게",      mm: 0.5 },
    { key: "STRONG", label: "강하게",      mm: 1 }
  ];
  var PHOTO_EDGE_SMOOTH_DEFAULT = 1;

  // ── 테두리 · 칼선 ──────────────────────────────────────────
  //   흰 테두리 = 칼선 폭 D 안에 하트(D − 2×BORDER) + 흰 테두리. 칼선이 0.5mm 밀려도 테두리 두께만 달라진다.
  //   블리드   = 하트 = 칼선, 하트 색을 칼선 밖 BLEED_MM 까지 (링 배지 방식). 이웃 배경이 겹치지 않게 간격을 벌린다.
  var BORDER_OPTIONS = ["흰 테두리 1.5mm (칼선 = 테두리 바깥)", "블리드 −1mm (칼선 = 하트)"];
  var BORDER_WHITE = 0, BORDER_BLEED = 1;
  var BORDER_DEFAULT = 0;
  var BORDER_MM = 1.5;
  var BLEED_MM = 1;
  var WHITE_HEX = "FFFFFF";

  // ── 오벌 (참고 3번 실측 — 타원 바깥선 폭 W = 1, y 아래, 타원 위 = 0) — 되돌리거나 반올림하지 말 것 ──
  //   h = 타원 높이 · ring1 = 바깥 링 · gap = 링 사이 · ring2 = 안쪽 가는 링 (바깥선에서 안쪽으로)
  var OVAL = { h: 1.2608, ring1: 0.0124, gap: 0.02, ring2: 0.0069 };
  // 얼굴 상자 (머리 꼭대기 ~ 턱 = Christmas 바로 아래 ~ 아래 문구 위) — 피사체 bbox 를 통째로 담고 가운데, 안쪽 크림 타원으로 클립
  var OVAL_FACE = { top: 0.387, bottom: 1.07, maxW: 0.78 };
  // "Merry" = 손글씨 point text. size = 글자 크기 · base = 기준선 (잉크 폭 0.414W · 아래 끝 0.272W 에 맞춘 값), 잉크 가운데
  var OVAL_MERRY = { size: 0.1625, base: 0.2206 };
  // "Christmas" = 세리프 point text. base = 기준선 · xh = 소문자 높이 (글자 크기 = xh ÷ 서체 xh). 폭은 서체 표 track 으로 원본(0.659W)에
  var OVAL_TITLE = { base: 0.3724, xh: 0.0783 };
  // 아래 문구 = 원호 (타원과 중심이 다르다) — cy = 원 중심 높이 · r = 기준선 반지름 · xh = 소문자 높이.
  //   maxDeg = 문구가 쓸 수 있는 반각 (원본 "from the Everstory Family" 가 ±50°). 넘치면 자간(trackMin 까지) → 크기.
  //   minCapMm = 대문자가 이보다 작아지면 완료 창 경고 (원본 비율 그대로면 1.75″ 에서 1.6mm)
  var OVAL_LINE = { cy: 0.7812, r: 0.3932, xh: 0.027, maxDeg: 58, trackMin: -10, minCapMm: 1.4 };
  // 아래 문구 틀 — {name} 자리에 이름. 보드도 이 표를 그대로 쓴다. 기본 = "Love, 이름" (이름 형태와 상관없이 말이 된다)
  var OVAL_LINE_PRESETS = ["Love, {name}", "{name}", "from the {name} Family", "{name}'s First Christmas"];
  var OVAL_LINE_PRESET_DEFAULT = 0;
  // 서체 — 위에서부터 있는 것을 쓴다 (Adobe Fonts). xh·cap = 소문자·대문자 높이/em ·
  //   track = "Christmas" 를 원본 폭으로 · lineTrack = 아래 문구를 원본 길이로 (1/1000 em — 서체 실측 + 브라우저 렌더 보정)
  var OVAL_SCRIPT_FONTS = [
    { name: "Great Vibes", ps: "GreatVibes-Regular" }
  ];
  var OVAL_FONTS = [
    { name: "Etna Semibold",           ps: "Etna-Semibold",          xh: 0.492, cap: 0.7,   track: -29, lineTrack: 47 },
    { name: "Utopia Semibold Display", ps: "UtopiaStd-SemiboldDisp", xh: 0.461, cap: 0.66,  track: -55, lineTrack: 32 },
    { name: "Lapture Display Bold",    ps: "LaptureDisplay-Bold",    xh: 0.485, cap: 0.673, track: -38, lineTrack: 44 }
  ];
  var OVAL_COLORS = { red: "9F1112", cream: "F9F3E1" };

  // ── MERRY (참고 2번 — 2026-10-07 ROUND 2 확정, 레터링 가로 0.8배) ─────────────────
  //   매 장 같은 부분(레터링·리본·크림·흰 테두리·칼선 모양) = templates/MERRY_ART 의 그룹 XM_FRAME
  //   (scripts/art_library/build_xmas_merry.jsx 가 만든다). 매 장은 얼굴·모자·이름만 얹는다.
  //   좌표 = 그림 단위 (CHRISTMAS 폭 cw 925, y 아래). cut* = 칼선 bbox — 시트에서는 칼선 폭 = 사이즈로 줄인다.
  //   cut* · cTop · cH · name* 는 빌드 도구 실측(templates/art_preview/xmas_merry_v1/SHAPES.json)과 같아야 한다 (테스트가 확인).
  //   얼굴: 턱 = CHRISTMAS 위 + chinK × 높이 · 피사체 높이 faceH × cw (폭 faceWMax × cw 까지) · 가운데 x0 + faceCx × cw
  //         (모자 끝이 오른쪽으로 흘러서 조금 왼쪽). 10-07 MERRY·CHRISTMAS 사이를 절반으로 줄이며(사용자) 얼굴 자리도 줄어
  //         0.6 → 0.49 (폭 0.54 → 0.44) — 모자가 MERRY 를, 턱이 CHRISTMAS 를 가리는 정도는 그대로. 빌드 그림의 크림이
  //         이 크기까지 담으므로 빌드 도구 FACE 와 같아야 한다 (SHAPES.json measure — 테스트가 확인).
  //   모자: 띠 폭 = 얼굴 폭 × hatBrimK · 띠 아래 가장 높은 점 = 얼굴 위에서 hatApexY × 높이 아래, 가운데에서 hatApexX × 폭 오른쪽.
  //         그림(templates/MERRY_HAT) px — 띠 아래 꼭대기 (hatApexPxX, hatApexPxY) · 띠 폭 hatBrimPx · 그림 hatPxW × hatPxH.
  //   이름: 리본 가운데 nameX · 기준선 nameBase · 크기 nameSize · 넘치면 nameMaxW 에 맞춰 줄인다 (참고 실측: 대문자 = 리본 두께 60%,
  //         DM Serif Display 대문자 0.66 em). 첫 글자만 대문자로 (참고 "Olivia") — 나머지는 쓴 그대로.
  var MERRY = { cutL: -8.5, cutT: 146.03, cutW: 1017, cutH: 923.4, cw: 925, x0: 37.5, cTop: 546.67, cH: 298.78,
                chinK: 0.7, faceH: 0.49, faceWMax: 0.44, faceCx: 0.432,
                hatBrimK: 0.8, hatApexX: 0.04, hatApexY: 0.2, hatApexPxX: 600, hatApexPxY: 500, hatBrimPx: 880, hatPxW: 1536, hatPxH: 1024,
                nameX: 500, nameBase: 982.57, nameSize: 130.38, nameMaxW: 408.3 };
  var MERRY_ART = "xmas_merry_art_v1.ai";
  var MERRY_HAT = "xmas_santa_hat_v1.png";
  var MERRY_NAME_FONTS = [
    { name: "DM Serif Display", ps: "DMSerifDisplay-Regular", cap: 0.66 }
  ];
  var MERRY_RED = "9F1112";

  // ── 사진 카드 A·C·D (2026-10-07 사용자 시안 2장 — 줄무늬·원본 사진 카드 시안을 누끼 카드로 발전시킨 두 번째 시안 기준) ──
  //   비율은 시안 그림을 눈으로 잰 값 (원본 파일 없음 — 파일을 받으면 다시 잰다). 전부 스티커 폭 W = 1, 위·왼쪽 = 0, y 아래.
  //   사진 = 누끼. 윗몸·전신 = 머리 띠(피사체 위 band0~band1 높이 줄의 폭)를 headW 에 맞추고 피사체 위 = subjTop,
  //   피사체 bbox 가운데 = 창 가운데, 아래는 창이 자른다. 얼굴(또는 모름) = faceW × faceH 상자에 통째로, 창 가운데.
  //   머리 띠가 피사체 폭의 wideK 를 넘으면 의자·손·모자까지 잰 것일 수 있어 완료 창에서 알린다 (생일 스크립트와 같은 규칙)
  var CARD_BAND = { band0: 0.08, band1: 0.20, wideK: 0.7 };
  // A 카드 — 크림 + 청록 테두리(edge), 위 Merry Christmas(기울임 · 잉크 폭 titleW) + 짧은 밑줄, 둥근 사진 창, 아래 청록 이름 띠
  var CARD = { h: 1.346, r: 0.067, edge: 0.016, titleBase: 0.124, titleW: 0.663, ulY: 0.169, ulW: 0.085, ulT: 0.0045,
               winL: 0.067, winT: 0.2135, winW: 0.865, winH: 0.847, winR: 0.04,
               subjTop: 0.247, headW: 0.37, faceW: 0.62, faceH: 0.70,
               barL: 0.034, barT: 1.079, barW: 0.932, barH: 0.234, barR: 0.036, nameBase: 1.263, nameSize: 0.211, nameMaxW: 0.82 };
  // C 버건디 카드 — 위 왼쪽 MERRY CHRISTMAS(띄운 대문자, 잉크 폭 capsW) + 오른쪽 가는 선, 크림 사진 창(각진), 아래 이름
  var SQUARE = { h: 1.144, r: 0.006, capsL: 0.064, capsBase: 0.097, capsCap: 0.025, capsW: 0.53, lineL: 0.64, lineR: 0.943, lineT: 0.003,
                 winL: 0.053, winT: 0.142, winW: 0.892, winH: 0.765,
                 subjTop: 0.159, headW: 0.39, faceW: 0.64, faceH: 0.68, nameBase: 1.087, nameSize: 0.215, nameMaxW: 0.86 };
  // D 누끼 + 이름 판 — 칸 높이 h. 칼선 = (_sil 윤곽 — 판 가운데 위까지) ∪ (판 + 크림 여백 margin). _sil 의 여백이 크림 테두리.
  //   판 = 청록 테두리(plateEdge) 크림 판, 이름 + 작은 MERRY CHRISTMAS. 얼굴 누끼는 턱이 판 위에 살짝 숨게 (faceBottom)
  //   border = _sil 윤곽을 바깥으로 더 띄운 크림 테두리 (시안 0.026W — _sil 여백만으로는 거의 안 보였다, 10-07 실측)
  var DIECUT = { h: 1.17, border: 0.025, plateL: 0.028, plateT: 0.84, plateW: 0.944, plateH: 0.303, plateR: 0.03, plateEdge: 0.009, margin: 0.028,
                 subjTop: 0.06, headW: 0.39, faceW: 0.62, faceH: 0.75, faceBottom: 0.90,
                 nameBase: 1.006, nameSize: 0.18, nameMaxW: 0.84, capsBase: 1.10, capsCap: 0.0216, capsW: 0.49 };
  var CARD_COLORS = { teal: "2F6B66", cream: "F5F1E7", panel: "ECE6DA", ink: "F4EFE4", burgCard: "6E3346" };
  // 서체 — 위에서부터 있는 것. Merry Christmas = 기울임 세리프 · 띄운 대문자 = 가는 세리프 · 이름 = MERRY_NAME_FONTS (DM Serif Display)
  var CARD_SCRIPT_FONTS = [
    { name: "Adobe Caslon Pro Semibold Italic", ps: "ACaslonPro-SemiboldItalic", cap: 0.673 },
    { name: "Baskerville SemiBold Italic",      ps: "Baskerville-SemiBoldItalic", cap: 0.662 },
    { name: "Georgia Italic",                   ps: "Georgia-Italic", cap: 0.693 }
  ];
  var CARD_CAPS_FONTS = [
    { name: "Baskerville",     ps: "Baskerville", cap: 0.662 },
    { name: "Iowan Old Style", ps: "IowanOldStyle-Roman", cap: 0.697 }
  ];

  // ── 큰 글자 MERRY CHRISTMAS 7~9 (2026-11-05 사용자 참고 4장 중 1~3번 · 4번 아치는 사용자가 뺐다) ──
  //   글자(·8번 얇은 안쪽 테두리) = 사용자 SVG(assets/xmas_typo/christmas_template_trio.svg — "서체 대신 이 SVG 그대로") 를
  //   scripts/art_library/build_xmas_typo.jsx 가 뽑은 그림 templates/xmas_typo_art_v1.ai — 그룹 XT_<디자인 key>,
  //   카드 정사각 1000 단위 (위·왼쪽 = 0). 안에 CHRISTMAS(사진 앞) · MERRY(사진 뒤) · FRAME(8번) · CARD(칠 없는 기준 사각).
  //   이름이 _FILL 로 끝나는 조각 = fill 색, 나머지 = ink 색 (9번 = 빨강 외곽선 + 크림 속). 색은 여기 표만 바꾸면 된다.
  //   아래 표 = 스티커 폭 W = 1, 위·왼쪽 = 0, y 아래. 정사각 카드(모서리 r), 칼선 = 카드 바깥. bg = 카드 색.
  //   사진 = 사진 카드와 같은 규칙 (참고 이미지 실측, 패널 626px): 윗몸·전신 = 머리 띠 폭 headW · 피사체 위 subjTop,
  //   얼굴 = faceW × faceH 상자 (가운데 faceCy). 사진은 카드 안쪽 clipIn 만큼 들어온 사각으로 자른다 (8번 = 안쪽 테두리 안).
  //   11-06 사용자 "얼굴일 땐 완전 크게, 윗몸·전신은 중간" → 키움: 얼굴 = 머리 위가 MERRY 중간, 턱 ≈ CHRISTMAS 위,
  //   윗몸·전신 = 머리 띠 ×1.17 (턱이 CHRISTMAS 위 근처, 참고처럼). 하린 얼굴·윗몸·전신 4장으로 맞춘 값.
  //   같은 날 "전신만 줄여" → 전신 = fullHeadW (윗몸의 0.83배 — 하린_103 입이 CHRISTMAS 에 가려지던 것, 턱이 글자 위로).
  //   이어서 "얼굴 조금 · 전신 아주 조금 더 · MERRY 10% 작게" → 얼굴 상자 ×0.93 (아래 = 턱 자리는 그대로, 위가 내려옴) ·
  //   fullHeadW 0.34 → 0.32 · merryK = MERRY 그림 배율 (위 가운데 고정 — 위 여백은 그대로, 아래 아치가 올라감).
  //   fade0 → fade1 = 사진 아래를 바탕색으로 지우는 그라데이션 (그 아래는 바탕색) — CHRISTMAS 사이로 몸이 딱 잘려 보이지 않게.
  //   되돌리거나 반올림하지 말 것.
  var TYPO_RED  = { bg: "cream", ink: "red", fill: "cream", r: 0.03, clipIn: 0,
                    subjTop: 0.21, headW: 0.41, fullHeadW: 0.32, faceW: 0.67, faceH: 0.61, faceCy: 0.495, fade0: 0.73, fade1: 0.86,
                    merryK: 0.9 };
  var TYPO_BOX  = { bg: "box", ink: "boxInk", fill: "boxInk", r: 0.03, clipIn: 0.042,
                    subjTop: 0.235, headW: 0.42, fullHeadW: 0.32, faceW: 0.67, faceH: 0.575, faceCy: 0.52, fade0: 0.76, fade1: 0.88,
                    merryK: 0.9 };
  var TYPO_LINE = { bg: "cream", ink: "red", fill: "cream", r: 0.03, clipIn: 0,
                    subjTop: 0.20, headW: 0.41, fullHeadW: 0.32, faceW: 0.67, faceH: 0.60, faceCy: 0.48, fade0: 0.72, fade1: 0.85,
                    merryK: 0.9 };
  // cream = 카드 · red = 글자(7)·외곽선(9) · box = 카드(8) · boxInk = 8번 글자·안쪽 테두리 — 참고 이미지 실측
  var TYPO_COLORS = { cream: "FEF2E6", red: "A7170F", box: "9B0E02", boxInk: "FFF1E3" };
  var TYPO_ART = "xmas_typo_art_v1.ai";
  var TYPO_UNIT = 1000;                                // 그림의 카드 한 변

  // ── 산타 10 (2026-11-06 사용자 SVG 2개 — "얼굴을 붙이는 것도 가능한가?" → 얼굴 누끼 전용 · 얼굴 = 첫 시안 모자 폭의 1.25배 확정) ──
  //   그림 = templates/SANTA_ART (scripts/art_library/build_xmas_santa.jsx ← assets/xmas_santa/santa_body.svg · santa_hat.svg):
  //   그룹 XS_BODY · XS_HAT (그림) · XS_BODY_SIL · XS_HAT_SIL (조각을 합친 바깥 윤곽) — 모두 기준 사각 REF = SVG viewBox.
  //   아래 수치 = 몸 SVG 단위 (몸 폭 683.34, 위·왼쪽 = 0, y 아래). brim* = 모자 SVG 단위.
  //   얼굴 = 누끼 피사체 bbox(_sil) 통째로: 폭 headW (높이 headHMax 까지) · 가운데 x = cx (칼라 V 가운데) ·
  //          아래(턱) = chin (칼라 V 가장 낮은 곳 103 보다 조금 아래 — 칼라가 턱 끝을 덮는다).
  //   모자 = 챙 아치(모자 x 40~800, 폭 brimArcW) = 피사체 폭 × brimK · 챙 아래 가운데 (brimX, brimY) = 피사체 위 + brimAt × 피사체 높이.
  //          사진은 챙 윗선(brimTopY) 위를 자른다 — 머리 꼭대기·털모자를 산타 모자가 덮은 것처럼.
  //   하린_68 얼굴 누끼 시안 2 "1.25배" 그대로 (머리 = 첫 시안 챙 폭 421 × 1.25, 챙 = 머리 × 1.05 를 피사체 bbox 기준으로 옮긴 값).
  //   칼선 = (몸 윤곽 ∪ 모자 윤곽 ∪ 얼굴 윤곽 — 챙 윗선 아래) 를 흰 테두리 BORDER_MM + closeMm 만큼 부풀린 뒤 closeMm 줄인 바깥선
  //          (다리 사이·방울 옆 좁은 틈을 메운다). 시트 = 사이즈가 칼선 높이 · 칸 폭은 고른 사진들의 모양이 정한다 (몸 크기는 칸마다 같다).
  var SANTA = { bodyW: 683.34, bodyH: 849.45, hatW: 1053.62,
                cx: 344, chin: 128.5, headW: 495.5, headHMax: 760,
                brimK: 1.115, brimArcW: 760, brimX: 410, brimY: 482, brimTopY: 273, brimAt: 0.35, closeMm: 1.5 };
  var SANTA_ART = "xmas_santa_art_v1.ai";

  // ── 장면 11 (2026-11-12 사용자 SVG "Merry Christmas Flat Vector Scene" — "이 상반신을 우측에 굉장히 크게") ──
  //   그림 = templates/SCENE_ART (scripts/art_library/build_xmas_scene.jsx ← assets/xmas_scene/merry_christmas_scene.svg):
  //   그룹 XC_TEXT (MERRY CHRISTMAS) · XC_FRONT (트리·선물·눈사람) — 둘 다 사진 앞 (11-13, 사진은 맨 뒤), 모두 기준 사각 REF = SVG viewBox 정사각.
  //   SVG 의 바탕은 그림 자리마다 구멍 뚫린 트레이스 패스라 버렸다 — 바탕은 여기 bg 색으로 카드를 칠한다 (SVG 바탕색 그대로).
  //   아래 표 = 스티커 폭 W = 1, 위·왼쪽 = 0, y 아래. 정사각 카드(모서리 r), 칼선 = 카드 바깥.
  //   사진 (11-12 하린 72·73·65 시안 "38% · 위 20%" 확정):
  //     윗몸·전신 = 머리 띠(CARD_BAND) 폭 = headW · 머리 띠 가운데 x = headCx · 피사체 위 = subjTop.
  //       몸이 카드 아래(+ bleed)에 못 미치면 내려서 아래를 맞춘다 (가슴까지만 오린 짧은 사진도 카드 끝이 자르게).
  //       전신은 다리가 카드 밖으로 잘려 윗몸처럼 보인다 — 따로 줄이지 않는다.
  //     얼굴(또는 모름) = faceW × faceH 상자에 통째로, 가운데 x = headCx, 피사체 아래 = 카드 아래 + bleed (목에서 끊긴다 — 완료 창이 알린다).
  //   되돌리거나 반올림하지 말 것.
  //   사진 왼쪽 판 (11-13 사용자 "오른쪽 왼쪽 바꿔서도 — 사진의 방향에 따라" → 같은 날 참고 이미지 "그냥 좌우반전만 주는게 아니라
  //     이런식의 배치를 따라볼까"): 사진은 뒤집지 않는다 (옷 글씨·가르마가 거꾸로 된다). 장면은 참고 이미지 배치 — 그림 XC_TEXT_R
  //     (글자 = XC_TEXT 와 같은 1.045배 묶음, 오른쪽 정렬·같은 높이) · XC_FRONT_R (트리·눈사람 0.88배, 오른쪽 아래, 안 뒤집음) — 수치는 build_xmas_scene.jsx SIDE_L.
  //     사람 = 참고처럼 더 크고 높게: 머리 띠 폭 headWL · 가운데 x headCxL · 피사체 위 subjTopL (11-13 시안 B — 참고 머리 가운데 ≈ 0.26,
  //     얼굴 누끼 상자도 같은 배율로 키운다). 사진마다 고른다 — 보드 OPTS.sceneSides {사진: "L"|"R"},
  //     없는 사진은 sceneSide (대화창 = 시트 전체, 기본 오른쪽).
  var SCENE = { bg: "FCF5EE", r: 0.03, headW: 0.38, headCx: 0.74, subjTop: 0.20, bleed: 0.01, faceW: 0.44, faceH: 0.55,
                headWL: 0.42, headCxL: 0.28, subjTopL: 0.12 };
  var SCENE_ART = "xmas_scene_art_v1.ai";
  var SCENE_SIDE_OPTIONS = ["사진 오른쪽 (글자·트리 왼쪽)", "사진 왼쪽 (글자·트리 오른쪽)"];
  // 눈 바닥 (11-13 사용자 "눈사람이 떠 있어 보여 — 눈을 넓게 깔든가 눈 색을 뚜렷하게, 옵션이 있어야" → 시안 4개 → "보드에서 고르게").
  //   SVG 의 눈 바닥은 바탕과 같은 크림색이라 안 보였다. 그림 = SCENE_ART 그룹 XC_SNOW_<key> (사진 왼쪽 판 _R),
  //   사진 앞에 깔고 카드 모양으로 자른다. 모양은 build_xmas_scene.jsx SNOW 표. NONE = 예전 그대로.
  //   색 = 흰색만 (11-13 사용자 "하늘색 같은 거 말고 그냥 하얀색" — 하늘색 눈 · 푸른 그림자 판은 뺐다, 되살리지 말 것).
  //   기본 = 그림 밑 둔덕. 시트 전체에 하나 (보드 칸 · 대화창).
  var SCENE_SNOWS = [
    { key: "NONE", label: "없음 — SVG 그대로" },
    { key: "MW",   label: "그림 밑 둔덕 · 흰 눈" },
    { key: "FW",   label: "카드 아래 전체 · 흰 눈" }
  ];
  var SCENE_SNOW_DEFAULT = 1;

  // ── 리스 12 (2026-11-14 사용자 SVG "Festive Green Striped Wreath" + 참고 이미지 — 리스 안 원에 산타 모자 아이 사진) ──
  //   그림 = templates/WREATH_ART (scripts/art_library/build_xmas_wreath.jsx ← assets/xmas_wreath/festive_green_striped_wreath.svg):
  //   그룹 XW_FRONT = 줄무늬 리스 + 리본 + MERRY(빨강 = 리본 색) · CHRISTMAS(초록 = SVG 그대로) — 사진 앞, 기준 사각 REF = viewBox 정사각.
  //   아래 표 = 스티커 폭 W = 1 (SVG 1254 단위 ÷ 1254), 카드 위·왼쪽 = 0, y 아래. 정사각 카드(모서리 r, bg = SVG 바탕색), 칼선 = 카드 바깥.
  //   사진 원 = 가운데 (cx, cy) · 반지름 dr — 리스 안 구멍에 들어가는 가장 큰 원(622, 628, r 334 — SVG 렌더 실측)보다 조금 작게
  //     = 참고 이미지 사진 원 (r ≈ 331, 줄무늬와 실 같은 틈). disc = 원 바탕 — 참고 이미지 사진 바탕색 실측 (누끼라 바탕이 비어서).
  //   사람 (11-14 누끼 5장 시안 머리 폭 24·28·32% 중 28% — 참고 이미지 얼굴 크기와 가장 비슷):
  //     윗몸·전신 = 머리 띠(CARD_BAND) 폭 headW · 머리 띠 가운데 x = cx · 피사체 위 subjTop (원 위 0.236 바로 아래).
  //       몸이 원 아래(+ bleed)에 못 미치면 내려서 맞춘다. 원이 자른다 (전신은 다리가 잘려 윗몸처럼).
  //     얼굴(또는 모름) = faceW × faceH 상자에 통째로, 원 가운데.
  //   되돌리거나 반올림하지 말 것.
  var WREATH = { bg: "FCF6EC", disc: "F0E1D3", r: 0.03, cx: 0.496, cy: 0.5008, dr: 0.264,
                 headW: 0.28, subjTop: 0.26, bleed: 0.01, faceW: 0.40, faceH: 0.44 };
  var WREATH_ART = "xmas_wreath_art_v1.ai";

  // ── 홀리데이 카드 13 (2026-11-19 사용자 SVG "holiday card no photo" — "얼굴 누끼나 목까지 누끼를 딴 사진을 여기에 더할 수 있게") ──
  //   그림 = templates/HOLIDAY_ART (scripts/art_library/build_xmas_holiday.jsx ← assets/xmas_holiday/holiday_card_no_photo.svg):
  //   그룹 XH_BODY = 머리 없는 만세 산타 몸 — **사진 뒤** (11-20 사용자 "얼굴이 산타 일러스트보다 앞에 레이어에 있어야" —
  //     처음엔 몸이 사진 앞이라 칼라가 턱 끝을 덮었다. 되돌리지 말 것. "겹치면 사진이 제일 뒤" 규칙의 예외 = 이 디자인의 산타 몸).
  //   그룹 XH_FRONT = MERRY CHRISTMAS · Warm Holiday Wishes(양옆 선) · 반짝 선 6개 — 사진 앞 (사진 상자와 안 겹친다).
  //   그룹 XH_LOVE = "With love," — 이름이 있을 때만. 모두 기준 사각 REF = SVG viewBox (1122 × 1402).
  //   SVG 의 예시 이름 "Olivia" 는 그림에서 뺐다 — 이름은 고객 이름으로 다시 쓴다 (편집 가능한 글자, 첫 글자만 대문자).
  //   아래 표 = 스티커 폭 W = 1 (SVG 단위 ÷ 1122), 카드 위·왼쪽 = 0, y 아래. 세로 카드 (h = 1402 ÷ 1122, 모서리 r, bg = SVG 바탕색),
  //   칼선 = 카드 바깥.
  //   사진 = 누끼 피사체 bbox(_sil) 통째로 (얼굴 누끼 · 목까지 누끼 같은 규칙 — 산타 10 과 같다):
  //     headW × headH 상자에 맞춤 · 가운데 x = cx (칼라 U 가운데, SVG 573) · 피사체 아래 = chin (SVG 736 — 칼라 U 바닥 717.6 보다
  //     조금 아래. 얼굴이 몸 앞이라 턱이 칼라 가운데를 18 만큼 덮고 얹힌다 — 목까지 딴 사진은 목 아래 잘린 선이 칼라 위에 보인다).
  //     상자 = SVG 374 × 396 — 위(340)가 위 글자 줄 아래 끝(318) 바로 밑, 좌우는 반짝 선 안쪽(318 ~ 792) 사이.
  //     11-19 사용자 "얼굴 더 크게" → 처음 값(340 × 360 · 아래 730)의 1.1배 + 턱을 6 더 내림 = 배치를 그대로 두고 키울 수 있는 끝.
  //     더 키우려면 배치를 바꿔야 한다 (시안 B 1.2배 = 위 글자 −14 · 산타 +28 · 아래 글자 +14 / C 1.3배 = Warm Holiday Wishes 줄 빼기).
  //   이름 = 잉크 가운데 nameCx ("With love," 가운데, SVG 564) · 기준선 nameBase · 글자 크기 nameSize (첫 서체로 "Olivia" 를 쓰면
  //     SVG 의 Olivia 와 폭·높이가 같다 — 폭 281.5 · l 높이 78.6) · nameMaxW 를 넘으면 줄인다. ink = SVG 크림.
  //   smallCap = 작은 글씨(Warm Holiday Wishes) 대문자 높이 — 완료 창이 mm 로 알린다 (minSmallCapMm 아래면 경고).
  //   **santaInPhoto (2026-11-21 사용자 "산타에 얼굴 붙이는 작업은 빼고 … 포토샵에서 산타를 만든 다음에 일러스트에선 산타 빼고
  //     나머지만") = true**: XH_BODY 를 그리지 않고, 사진(포토샵에서 합친 산타 누끼 — 피사체 bbox 통째)을 **무대**에 맞춰 넣는다.
  //     무대 = figW × figH (SVG 504 × 820 — 폭 = 원래 몸 폭 310 ~ 814 · 위 340 = 위 글자 줄 아래 끝 318 바로 밑 · 아래 1160 = 원래
  //     부츠 바닥), 가운데 x = figCx (SVG 562 = 몸 가운데) · 피사체 아래 = figBottom. 원래 몸에 얼굴만 얹은 그림이면 예전과 같은
  //     자리·크기가 되고 (폭으로 맞음), 모자·큰 얼굴로 키가 커지면 무대 높이에 맞춰 산타 전체가 줄어든다 (반짝 선은 제자리).
  //     사진 종류(얼굴·윗몸·전신)는 보지 않는다 — 합친 그림은 버킷이 크기를 말해 주지 않는다. false 로 돌리면 위의 예전 방식
  //     (몸 그림 + 얼굴 상자 cx·chin·headW·headH) 그대로.
  //   **이름 없을 때 무대 (2026-11-24 사용자 "이름이 없을 때 너무 위에 올라와 있는 느낌" → ROUND 1 시안 C 선택)**: With love 줄이
  //     빠지면 발끝(1160) ~ 카드 끝(1402) 이 비어 산타가 위로 쏠려 보였다 → figCxNoName · figBottomNoName · figWNoName · figHNoName
  //     = 이름 있을 때 무대의 1.08배 (SVG 544.3 × 885.6), 아래 1280 (위 394.4 — 위 글자 줄과 76 · 카드 끝과 122). 반짝 선(XH_FRONT
  //     안 SPARK)도 무대와 같이 옮기고 같은 배율로 키운다 — 머리와의 거리가 이름 있을 때와 같다 (제자리면 모자 옆에 떠 보였다).
  //     이름 있을 때는 위 fig* 그대로. santaInPhoto 일 때만 쓴다.
  //   되돌리거나 반올림하지 말 것.
  var HOLIDAY = { h: 1.2496, bg: "023949", ink: "FBEACF", r: 0.03,
                  santaInPhoto: true, figCx: 0.5009, figBottom: 1.0339, figW: 0.4492, figH: 0.7308,
                  figCxNoName: 0.5009, figBottomNoName: 1.1408, figWNoName: 0.4851, figHNoName: 0.7893,
                  cx: 0.5107, chin: 0.656, headW: 0.3333, headH: 0.3529,
                  nameCx: 0.5027, nameBase: 1.1827, nameSize: 0.0988, nameMaxW: 0.66,
                  smallCap: 0.0294, minSmallCapMm: 1.2 };
  var HOLIDAY_ART = "xmas_holiday_art_v1.ai";
  // 바탕색 (2026-11-24 사용자 "배경을 다른 색으로 만드는 옵션도 … 크리스마스 테마로 좀 여러개" → ROUND 2 시안에서 "추천 5 + 크림 초록").
  //   시트 전체에 하나 (보드 칸 · 대화창), 기본 = SVG 그대로 청록. bg = 카드 · ink = 글자·반짝 선·With love·이름.
  //   그림(XH_FRONT · XH_LOVE)은 크림 조각 + **글자 구멍(A·R 속) 조각이 청록으로 칠해져 있다** → 바탕만 바꾸면 글자 속에 청록 점이
  //   남는다. 그래서 밝은 조각 = ink, 어두운 조각 = bg 로 다시 칠한다 (_holidayRecolor). 첫 줄 = 그림 원래 색 (HOLIDAY.bg · ink).
  //   빨강·파인 = 하트 PALETTE · 버건디 = 사진 카드 C(CARD_COLORS.burgCard) · 남색 = 새 색. 진빨강(MERRY_RED)은 산타 옷·모자와 묻혀서,
  //   크림 + 빨강 글자는 작은 글씨가 약해서 뺐다 (시안 ROUND 2). 크림 바탕은 흰 눈사람·흰 털이 묻힐 수 있다 (완료 창이 알린다).
  var HOLIDAY_COLORS = [
    { key: "TEAL",     label: "청록 — SVG 그대로",  bg: "023949", ink: "FBEACF" },
    { key: "RED",      label: "빨강",               bg: "B34848", ink: "F8F3E4" },
    { key: "BURGUNDY", label: "버건디",             bg: "6E3346", ink: "FBEACF" },
    { key: "PINE",     label: "파인 초록",           bg: "2E5339", ink: "F3EAD3" },
    { key: "NAVY",     label: "밤 남색",             bg: "1E2A4A", ink: "FBEACF" },
    { key: "CREAM",    label: "크림 + 초록 글자",    bg: "F3EAD3", ink: "2E5339", light: true }
  ];
  var HOLIDAY_COLOR_DEFAULT = 0;
  // 이름 서체 — 위에서부터 있는 것. Minion Bold Italic = Illustrator 에 같이 깔리는 Minion Variable Concept 의 굵기 (Adobe Fonts 를
  //   안 켜도 있다) — SVG "Olivia" 와 폭/높이 비율이 같다 (후보 16개 비교, 11-19). vf · wght = 보드 미리보기가 읽을 가변 서체 파일
  //   (PostScript 이름) 과 굵기. cap = 대문자 높이/em (서체 실측).
  var HOLIDAY_NAME_FONTS = [
    { name: "Minion Bold Italic",  ps: "MinionConceptItalic-Bold", vf: "MinionVariableConcept-Italic", wght: 700, cap: 0.65 },
    { name: "Etna Bold Italic",    ps: "Etna-BoldItalic",    cap: 0.70 },
    { name: "Georgia Bold Italic", ps: "Georgia-BoldItalic", cap: 0.693 }
  ];

  // ── 사진 종류 — 하트는 머리만 오린 얼굴 누끼용. 다른 종류는 만들되 완료 창에서 알린다 ──
  // 종류 = 보드가 보낸 값(OPTS.shotTypes) > 파일명 표시 (range.jsx 와 같은 표).
  var SHOT_NAME_TOKEN_RE = /_(BIG|MED|SML|XXL|XL|XS|S|M|L|FAM)$/i;
  var SHOT_NAME_TYPES = { SML: "face", XS: "face", S: "face", MED: "upper", M: "upper", L: "upper",
                          BIG: "full", XL: "full", XXL: "full", FAM: "full" };


  // ═══════════════════════════════════════════════════════
  //  MAIN
  // ═══════════════════════════════════════════════════════
  var QUIET = false;   // 주입 실행(테스트)이면 완료 창 대신 결과를 전역에 담는다
  var GUARDED = false; // 만드는 동안 Illustrator 경고 창을 꺼 둔 상태 — 완료 창은 켠 뒤에 띄운다
  var PENDING = "";
  var ART_DOCS = [];   // 이번 실행에서 연 그림 문서 (MERRY) — _closeArtDocs 가 닫는다 (var 는 호이스팅 안 되니 메인 흐름보다 위)

  // 보드 옵션도 맨 처음 꺼내고 지운다 (2026-12-05) — 예전엔 대화창 직전(_consumePreset)에야 지워서
  // 폴더 취소·사진 0개로 먼저 끝나면 남았고, 다음 File → Scripts 실행이 예전 주문 값으로 대화창 없이 돌았다.
  var PRESET_RAW = null;
  try { PRESET_RAW = $.global.__EVERSTORY_XMAS_OPTS__; } catch (ePr) {}
  try { $.global.__EVERSTORY_XMAS_OPTS__ = undefined; } catch (ePr2) {}

  var folder = _launchFolder() ||
    Folder.selectDialog("02_cutout 폴더 선택 (_clean.psd + _sil.png 페어)");
  if (!folder) return;

  var pairs = _collectPairs(folder);
  if (pairs.length === 0) {
    alert("선택한 폴더에 _clean.psd 가 없습니다.");
    return;
  }

  var opt = _showDialog(pairs, folder);
  if (!opt) return;

  // 입력 검증이 아니라 자동화가 멈추지 않게 하는 장치 — 끝나면 원래대로 되돌리고 완료 창을 띄운다 (ring.jsx 와 같은 가드)
  var prevUIL = null;
  try { prevUIL = app.userInteractionLevel; app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS; GUARDED = true; } catch (eUI) {}

  // 선택 페어별 _sil 트레이스 (피사체 실제 bbox)
  var noSil = 0;
  for (var si = 0; si < opt.selectedPairs.length; si++) {
    opt.selectedPairs[si].silInfo = null;
    if (opt.selectedPairs[si].sil) {
      try { opt.selectedPairs[si].silInfo = _silSubjectInfo(opt.selectedPairs[si].sil); } catch (eSil) {}
    }
    if (!opt.selectedPairs[si].silInfo) noSil++;
  }

  try {
    _buildSheet(opt, folder, noSil);
  } catch (e) {
    _report("실패: " + ((e && e.message) ? e.message : String(e)) +
          (e && e.line ? ("  (line " + e.line + ")") : ""));
  } finally {
    _closeArtDocs();                                  // MERRY 그림 문서 — 실패해도 열린 채 두지 않는다
    if (prevUIL !== null) { try { app.userInteractionLevel = prevUIL; } catch (eR) {} }
    GUARDED = false;
    if (PENDING) _report(PENDING);
  }


  // ═══════════════════════════════════════════════════════
  //  SHEET BUILD
  // ═══════════════════════════════════════════════════════
  function _buildSheet(opt, folder, noSil) {
    var design = DESIGNS[opt.designIdx] || DESIGNS[0];
    var oval = (design.key === "OVAL");
    var merry = (design.key === "MERRY");
    var card = _cardSpec(design.key);                  // 사진 카드 A·C·D 표 (아니면 null)
    var typo = _typoSpec(design.key);                  // 큰 글자 7~9 표 (아니면 null)
    var santa = (design.key === "SANTA");              // 산타 10
    var scene = (design.key === "SCENE");              // 장면 11
    var wreath = (design.key === "WREATH");            // 리스 12
    var holiday = (design.key === "HOLIDAY");          // 홀리데이 카드 13
    if (oval || merry || santa) opt.border = BORDER_WHITE;   // 오벌·MERRY·산타는 흰 테두리만 (머리 주석)
    if (card || typo || scene || wreath || holiday) opt.border = BORDER_BLEED;   // 사진 카드·큰 글자·장면·리스·홀리데이는 테두리 없이 칼선 = 바깥 모양 (b = 0)
    var D    = opt.sizeMm * MM_TO_PT;                  // 칼선 폭
    var white = (opt.border === BORDER_WHITE);
    var b    = 0;
    if (white) b = BORDER_MM * MM_TO_PT;
    var W    = D - 2 * b;                              // 하트·타원 그림 폭
    var cutH = HEART.h * W + 2 * b;                    // 칼선 높이 (위 = 봉우리 + b, 아래 = 꼭지 원호)
    if (oval) cutH = OVAL.h * W + 2 * b;
    if (merry) cutH = D * MERRY.cutH / MERRY.cutW;     // MERRY 는 흰 테두리까지 그림에 들어 있다 — 칼선 bbox 비율 그대로
    if (card) cutH = card.h * D;                       // 사진 카드 = 폭 × h (D 는 칸 높이)
    if (typo || scene || wreath) cutH = D;             // 큰 글자·장면·리스 = 정사각 카드
    if (holiday) cutH = HOLIDAY.h * D;                 // 홀리데이 = 세로 카드 (폭 × h)
    var cellW = D;                                     // 칸 폭 (산타만 사진들의 모양이 정한다)
    var sk = 0, sU = null;                             // 산타 — pt / 몸 단위 · 고른 사진들 bbox 합 (몸 단위)
    if (santa) {
      for (var sg = 0; sg < opt.selectedPairs.length; sg++) {
        var sbx = _santaGeo(opt.selectedPairs[sg]).box;
        if (!sU) sU = [sbx[0], sbx[1], sbx[2], sbx[3]];
        else { sU[0] = Math.min(sU[0], sbx[0]); sU[1] = Math.min(sU[1], sbx[1]); sU[2] = Math.max(sU[2], sbx[2]); sU[3] = Math.max(sU[3], sbx[3]); }
      }
      cutH = D;                                        // 산타 = 사이즈가 칼선 높이
      sk = (D - 2 * b) / (sU[3] - sU[1]);
      cellW = (sU[2] - sU[0]) * sk + 2 * b;
    }
    var padX = BODY_PADDING_X_MM * MM_TO_PT;
    var padY = BODY_PADDING_Y_MM * MM_TO_PT;
    // 블리드면 이웃 배경끼리 겹치지 않게 간격을 블리드 2배까지 벌린다 (링 배지와 같은 규칙)
    var gapMm = GAP_DEFAULT_MM;
    if (!white && !card && !typo && !scene && !wreath && !holiday && 2 * BLEED_MM > gapMm) gapMm = 2 * BLEED_MM;
    var gap  = gapMm * MM_TO_PT;

    var templateFile = _resolveTemplate();
    if (!templateFile || !templateFile.exists) {
      alert(TEMPLATE_NAME + " 를 찾을 수 없습니다.\n스크립트와 같은 위치의 templates/ 폴더를 확인하세요.");
      return;
    }
    var doc = _openTemplateDoc(templateFile);

    var bodyPath, headerText;
    try {
      bodyPath   = _findInfoPath(doc, "body");
      headerText = _findInfoPath(doc, "header_right");
      if (headerText.typename !== "TextFrame")
        throw new Error("info > header > header_right 가 TextFrame 이 아닙니다 (현재: " +
          headerText.typename + "). 템플릿에서 같은 이름의 다른 오브젝트를 제거하세요.");
    } catch (eTmpl) {
      alert(eTmpl.message);
      try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (ec) {}
      return;
    }

    var printLayer = doc.layers.add(); printLayer.name = "PrintData";
    // 하트 + 사진 테두리 — 테두리 패스만 따로 다듬을 수 있게 PrintData 안 하위 레이어로 나눈다 (10-20 사용자).
    //   위→아래 = (사진·이름 — PrintData 바로 안) → PhotoEdge (테두리, 하트로 잘라 둔 그냥 패스) → HeartBase (흰 판·하트·체크)
    //   클립 그룹이 아니라 잘라 둔 패스라서 PhotoEdge 레이어를 고르면 테두리만 골라진다 (클립 패스가 같이 안 잡힌다)
    opt.heartLayers = null;
    if (!oval && !merry && !card && !typo && !santa && !scene && !wreath && !holiday && (PHOTO_EDGES[opt.photoEdge || 0] || {}).fill) {
      var edgeL = printLayer.layers.add(); edgeL.name = "PhotoEdge";
      var baseL = printLayer.layers.add(); baseL.name = "HeartBase";
      edgeL.zOrder(ZOrderMethod.SENDTOBACK);
      baseL.zOrder(ZOrderMethod.SENDTOBACK);
      opt.heartLayers = { base: baseL, edge: edgeL };
    }
    var kissLayer  = doc.layers.add(); kissLayer.name  = "KissCut";
    var cutSpot = _ensureCutContour(doc);

    var bb = bodyPath.geometricBounds;   // [L, T, R, B]  (T > B, y-up)
    var bL = bb[0], bT = bb[1], bR = bb[2], bB = bb[3];
    var binW = (bR - bL) - 2 * padX;
    var binH = (bT - bB) - 2 * padY;
    if (binW <= 0 || binH <= 0) {
      alert("info > body 영역이 padding 보다 작습니다.");
      try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (ec2) {}
      return;
    }

    var cells = _gridCells(binW, binH, cellW, cutH, gap);
    var nCols = _gridCols(binW, cellW, gap);
    if (cells.length === 0) {
      try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eClose) {}
      alert("이 사이즈는 body 영역에 한 칸도 안 들어갑니다. 더 작은 사이즈를 고르세요.");
      return;
    }

    var nf = _resolveNameFont();
    if (merry) nf = _resolveFontList(MERRY_NAME_FONTS);
    var of = null;                                     // 오벌 서체 — 손글씨(Merry) · 세리프(Christmas·아래 문구)
    if (oval) of = { script: _resolveFontList(OVAL_SCRIPT_FONTS), serif: _resolveFontList(OVAL_FONTS) };
    var cf = null;                                     // 사진 카드 서체 — 기울임(Merry Christmas) · 띄운 대문자 · 이름
    if (card) cf = { script: _resolveFontList(CARD_SCRIPT_FONTS), caps: _resolveFontList(CARD_CAPS_FONTS), name: _resolveFontList(MERRY_NAME_FONTS) };
    var dieShapes = {};                                // D — 사진마다 한 번 만든 칼선 모양 (칸마다 복제)
    var ta = null;                                     // 큰 글자 그림 — XT_<key> (칸마다 복제)
    if (typo) {
      try { ta = _openTypoArt(doc, design.key); }
      catch (eTa) {
        _closeArtDocs();
        try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eCt) {}
        throw eTa;
      }
    }
    var sc = null;                                     // 장면 그림 — XC_TEXT · XC_FRONT (칸마다 복제)
    if (scene) {
      try { sc = _openSceneArt(doc, opt.sceneSnow); }
      catch (eSc) {
        _closeArtDocs();
        try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eCsc) {}
        throw eSc;
      }
    }
    var wa = null;                                     // 리스 그림 — XW_FRONT (칸마다 복제)
    if (wreath) {
      try { wa = _openWreathArt(doc); }
      catch (eWa) {
        _closeArtDocs();
        try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eCwa) {}
        throw eWa;
      }
    }
    var ha = null, hf = null;                          // 홀리데이 그림 — XH_BODY · XH_FRONT · XH_LOVE (칸마다 복제) · 이름 서체
    if (holiday) {
      hf = _resolveFontList(HOLIDAY_NAME_FONTS);
      try { ha = _openHolidayArt(doc); }
      catch (eHa) {
        _closeArtDocs();
        try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eCha) {}
        throw eHa;
      }
    }
    var sa = null;                                     // 산타 그림 — XS_BODY · XS_HAT · 윤곽 둘 (칸마다 복제)
    if (santa) {
      try { sa = _openSantaArt(doc); }
      catch (eSa) {
        _closeArtDocs();
        try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eCs) {}
        throw eSa;
      }
    }
    var mf = null;                                     // MERRY 그림 — XM_FRAME · 모자 PNG (칸마다 복제)
    if (merry) {
      try { mf = _openMerryArt(doc); }
      catch (eArt) {
        try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eCa) {}
        throw eArt;
      }
    }
    var sel = opt.selectedPairs;
    var placed = 0, failed = 0, minFontPt = 1e9, fitNote = "", firstErr = "", edgeMiss = {};
    for (var i = 0; i < cells.length; i++) {
      var pair = sel[i % sel.length];                 // 칸마다 돌아가며
      var swatch = PALETTE[0];
      var diag = Math.floor(i / nCols) + i % nCols;
      if (opt.colorMode === 1) swatch = PALETTE[diag % PALETTE.length];
      else if (opt.colorMode === 2) swatch = GINGHAM[0];
      else if (opt.colorMode === 3) swatch = GINGHAM[1];
      else if (opt.colorMode === 4) swatch = GINGHAM[diag % GINGHAM.length];
      var x0 = bL + padX + cells[i].x;               // 칼선 bbox 왼쪽 위 (y 위로)
      var y0 = bT - padY - cells[i].y;
      try {
        var r;
        if (santa) r = _composeSantaAt(doc, printLayer, kissLayer, cutSpot, pair, opt, x0, y0, cellW, b, sk, sU, sa, dieShapes);
        else if (scene) r = _composeSceneAt(doc, printLayer, kissLayer, cutSpot, pair, opt, x0, y0, D, sc);
        else if (wreath) r = _composeWreathAt(doc, printLayer, kissLayer, cutSpot, pair, opt, x0, y0, D, wa);
        else if (holiday) r = _composeHolidayAt(doc, printLayer, kissLayer, cutSpot, pair, opt, x0, y0, D, ha, hf);
        else if (typo) r = _composeTypoAt(doc, printLayer, kissLayer, cutSpot, pair, opt, design.key, x0, y0, D, ta);
        else if (card) r = _composeCardAt(doc, printLayer, kissLayer, cutSpot, pair, opt, design.key, x0, y0, D, cf, dieShapes);
        else if (oval) r = _composeOvalAt(doc, printLayer, kissLayer, cutSpot, pair, opt, x0, y0, D, of);
        else if (merry) r = _composeMerryAt(doc, printLayer, kissLayer, cutSpot, pair, opt, x0, y0, D, mf, nf);
        else r = _composeHeartAt(doc, printLayer, kissLayer, cutSpot, pair, opt, swatch, x0, y0, D, nf);
        if (r.fontPt < minFontPt) minFontPt = r.fontPt;
        if (r.fit && !fitNote) fitNote = r.fit;
        if (r.edgeMiss) edgeMiss[pair.base] = true;
        placed++;
      } catch (eC) {
        failed++;
        if (!firstErr) firstErr = (eC && eC.message) ? eC.message : String(eC);
      }
    }

    _closeArtDocs();
    app.activeDocument = doc;
    for (var dk in dieShapes) {                        // D·산타 칼선 원본 (숨긴 채 쓰던 것) — 시트에 남기지 않는다
      if (dieShapes.hasOwnProperty(dk) && dieShapes[dk]) { try { dieShapes[dk].shape.remove(); } catch (eDs) {} }
    }
    // z-order 위→아래 = KissCut → info(템플릿) → PrintData (CLAUDE.md 고정 컨벤션).
    try { kissLayer.move(doc, ElementPlacement.PLACEATBEGINNING); } catch (eK) {}
    try { printLayer.move(doc, ElementPlacement.PLACEATEND); } catch (eP) {}
    doc.selection = null;

    _drawHeader(opt, sel.length, headerText);

    var savedPath = "", saveErr = "";
    try {
      var outF = _resolveOutputFolder(folder);
      var fname = _timestamp() + "_XMAS_" + design.key + "_" + _sizeTag(opt.sizeMm) + "_sheet01.ai";
      var sf = new File(outF.fsName + "/" + fname);
      _saveAi(doc, sf);
      savedPath = sf.fsName;
    } catch (eS) {
      saveErr = (eS && eS.message) ? eS.message : String(eS);
    }

    var cols = _gridCols(binW, cellW, gap);
    var rows = (cols > 0) ? Math.round(cells.length / cols) : 0;
    if (minFontPt > 1e8) minFontPt = 0;
    var capSpec = nf.spec;                             // 대문자 높이를 잴 서체 — 하트 = 이름, 오벌 = 아래 문구(세리프)
    if (oval) capSpec = of.serif.spec;
    if (card) capSpec = cf.name.spec;
    if (holiday) capSpec = hf.spec;
    var capMm = (minFontPt * capSpec.cap) / MM_TO_PT;

    // 하트·오벌은 머리만 오린 얼굴 누끼용 — 다른 종류는 만들되 알린다
    var notFace = [], wideHead = [], faceOnly = [];
    for (var q = 0; q < sel.length; q++) {
      var st = _shotType(opt, sel[q].base);
      if (holiday && HOLIDAY.santaInPhoto) continue;   // 홀리데이 = 포토샵에서 합친 산타 통째 — 사진 종류를 보지 않는다 (11-21)
      if (card || typo || scene || wreath) {           // 사진 카드·큰 글자·장면·리스는 윗몸·전신도 된다 — 머리 띠가 너무 넓은 것만 알린다
        var sq = sel[q].silInfo;
        if ((st === "upper" || st === "full") && sq && sq.wFrac > 0 && sq.headWFrac / sq.wFrac > CARD_BAND.wideK) wideHead.push(sel[q].base);
        if (scene && st !== "upper" && st !== "full") faceOnly.push(sel[q].base);   // 장면은 윗몸용 — 얼굴 누끼는 목에서 끊긴다
        continue;
      }
      if (st && st !== "face") notFace.push(sel[q].base);
    }

    // 디자인별 줄 (사이즈 · 글자 · 서체 · 색) 과 경고
    var body, warn, check;
    if (holiday) {
      var hName = _merryNameText(opt.name), hSmall = HOLIDAY.smallCap * opt.sizeMm;
      body =
        "사이즈: " + opt.sizeMm + "mm (" + _sizeTag(opt.sizeMm) + ") = 칼선 폭  /  칼선 " + opt.sizeMm + " × " + (cutH / MM_TO_PT).toFixed(1) + "mm 세로 카드\n" +
        "그림: " + HOLIDAY_ART + " (사용자 SVG 그대로) — " +
        (HOLIDAY.santaInPhoto ? "산타는 사진(포토샵에서 합친 그림)에서 — 스크립트는 산타 몸을 안 그려요" : "얼굴이 산타 몸 앞 (턱이 칼라 위에 얹혀요)") +
        " · 글자·반짝 선은 사진 앞\n";
      var hC = _holidayColor(opt.holidayColor);
      body += "바탕색: " + hC.label + " (#" + hC.bg + " · 글자 #" + hC.ink + ")\n";
      if (hName) body += "이름: " + hName + "  /  서체 " + hf.spec.name + "  /  대문자 " + capMm.toFixed(1) + "mm" + (fitNote ? ("  /  " + fitNote) : "") + "\n";
      else body += "이름: — (비워서 With love 줄도 뺐어요" + (HOLIDAY.santaInPhoto ? " · 산타를 " + (HOLIDAY.figHNoName / HOLIDAY.figH).toFixed(2) +
        "배로 키워 아래로 내렸어요, 반짝 선도 따라감" : "") + ")\n";
      body += "작은 글씨 (Warm Holiday Wishes · With love,): 대문자 " + hSmall.toFixed(1) + "mm\n";
      warn = "";
      if (hName) warn += _fontWarn(HOLIDAY_NAME_FONTS, hf);
      if (hSmall < HOLIDAY.minSmallCapMm - 0.005) warn += "⚠ 작은 글씨 대문자 " + hSmall.toFixed(1) + "mm — 작아서 인쇄가 뭉갤 수 있어요. 사이즈를 올리는 게 좋아요.\n";
      if (hC.light) warn += "⚠ 밝은 바탕 — 흰 눈사람·산타 흰 털처럼 흰 부분이 바탕에 묻힐 수 있어요. 사진을 확인하세요.\n";
      if (HOLIDAY.santaInPhoto)
        check = "확인: 칼선 = 카드 바깥 / 사진이 포토샵에서 합친 산타(몸 + 얼굴)인지 — 얼굴만 딴 사진이면 몸 없이 얼굴만 크게 나와요 / 산타가 위 글자·With love 에 닿지 않는지 / 이름이 카드 안에 들어갔는지.";
      else
        check = "확인: 칼선 = 카드 바깥 / 턱이 칼라 위에 자연스럽게 얹혔는지 (목까지 딴 사진은 잘린 선이 보여요) / 머리가 Warm Holiday Wishes·반짝 선에 닿지 않는지 / 이름이 카드 안에 들어갔는지.";
    } else if (wreath) {
      body =
        "사이즈: " + opt.sizeMm + "mm (" + _sizeTag(opt.sizeMm) + ") = 칼선 폭  /  칼선 " + opt.sizeMm + " × " + opt.sizeMm + "mm 정사각 카드\n" +
        "그림: " + WREATH_ART + " (사용자 SVG 리스 — MERRY 빨강 · CHRISTMAS 초록) — 사진은 리스 안 원, 맨 뒤\n" +
        "사진: 원 지름 " + Math.round(2 * WREATH.dr * 100) + "% · 윗몸 머리 폭 " + Math.round(WREATH.headW * 100) + "% · 머리 위 " +
          Math.round(WREATH.subjTop * 100) + "% · 얼굴 누끼는 원 가운데\n";
      warn = "";
      if (wideHead.length > 0) warn += "⚠ 머리 높이에 넓은 것(모자·의자·손 등)이 같이 있는 사진 " + wideHead.length + "장 (" + wideHead.join(", ") +
        ") — 머리가 작게 나왔을 수 있어요. 사진을 바꾸거나 Illustrator 에서 키우세요.\n";
      check = "확인: 칼선 = 카드 바깥 / 머리가 원 위에서 잘리지 않았는지 / 몸 아래가 원 끝까지 내려왔는지.";
    } else if (scene) {
      body =
        "사이즈: " + opt.sizeMm + "mm (" + _sizeTag(opt.sizeMm) + ") = 칼선 폭  /  칼선 " + opt.sizeMm + " × " + opt.sizeMm + "mm 정사각 카드\n" +
        "그림: " + SCENE_ART + " (사용자 SVG 그대로) — 사진은 맨 뒤 · MERRY CHRISTMAS·눈·트리·눈사람이 앞\n" +
        "사진 (오른쪽 판): 머리 폭 " + Math.round(SCENE.headW * 100) + "% · 머리 위 " + Math.round(SCENE.subjTop * 100) + "% · 몸 아래는 카드 끝이 자름" +
          "  /  " + _sceneSideText(opt, sel) + "\n" +
        "눈 바닥: " + _sceneSnowLabel(opt.sceneSnow) + "\n";
      warn = "";
      if (faceOnly.length > 0) warn += "⚠ 윗몸·전신 누끼가 아닌 사진 " + faceOnly.length + "장 (" + faceOnly.join(", ") +
        ") — 장면은 윗몸용이라 얼굴 누끼는 카드 아래에서 목이 끊겨 보여요.\n";
      if (wideHead.length > 0) warn += "⚠ 머리 높이에 넓은 것(모자·의자·손 등)이 같이 있는 사진 " + wideHead.length + "장 (" + wideHead.join(", ") +
        ") — 머리가 작게 나왔을 수 있어요. 사진을 바꾸거나 Illustrator 에서 키우세요.\n";
      check = "확인: 칼선 = 카드 바깥 / 머리가 CHRISTMAS 끝에 닿지 않는지 / 몸 아래가 카드 끝까지 내려왔는지.";
    } else if (santa) {
      body =
        "사이즈: 칼선 높이 " + opt.sizeMm + "mm (" + _sizeTag(opt.sizeMm) + ")  /  칸 " + (cellW / MM_TO_PT).toFixed(1) + " × " + opt.sizeMm +
          "mm  /  흰 테두리 " + BORDER_MM + "mm\n" +
        "그림: " + SANTA_ART + " (사용자 SVG 산타 몸·모자) — 얼굴은 칼라 위, 모자는 얼굴 폭에 맞춰 얹었어요\n";
      warn = "";
      check = "확인: 칼선 = 흰 테두리 바깥 (다리 사이 틈은 메움) / 모자가 머리 꼭대기를 덮는지 / 턱이 칼라 위에 앉았는지.";
    } else if (typo) {
      body =
        "사이즈: " + opt.sizeMm + "mm (" + _sizeTag(opt.sizeMm) + ") = 칼선 폭  /  칼선 " + opt.sizeMm + " × " + opt.sizeMm + "mm 정사각 카드\n" +
        "글자: " + TYPO_ART + " (사용자 SVG 그대로) — MERRY 는 사진 뒤 · CHRISTMAS 는 사진 앞\n";
      warn = "";
      if (wideHead.length > 0) warn += "⚠ 머리 높이에 넓은 것(모자·의자·손 등)이 같이 있는 사진 " + wideHead.length + "장 (" + wideHead.join(", ") +
        ") — 머리가 작게 나왔을 수 있어요. 사진을 바꾸거나 Illustrator 에서 키우세요.\n";
      check = "확인: 칼선 = 카드 바깥 / 머리가 MERRY 를 너무 많이 가리지 않는지 / 몸이 CHRISTMAS 쪽에서 자연스럽게 사라지는지.";
    } else if (card) {
      body =
        "사이즈: " + opt.sizeMm + "mm (" + _sizeTag(opt.sizeMm) + ") = 칼선 폭  /  칼선 " + opt.sizeMm + " × " + (cutH / MM_TO_PT).toFixed(1) + "mm" +
          (design.key === "DIECUT" ? " 칸 (칼선 = 사진 윤곽 + 이름 판)" : "") + "\n" +
        "이름: " + (_trim(_composeHangulNFC(opt.name || "")) || "—") + "  /  서체 " + cf.name.spec.name + "  /  대문자 " + capMm.toFixed(1) + "mm" +
          (fitNote ? ("  /  " + fitNote) : "") + "\n" +
        "글자: " + (design.key === "CARD" ? cf.script.spec.name + " (Merry Christmas)" : cf.caps.spec.name + " (MERRY CHRISTMAS)") + "\n";
      warn = _fontWarn(MERRY_NAME_FONTS, cf.name) + _fontWarn(CARD_SCRIPT_FONTS, cf.script) + _fontWarn(CARD_CAPS_FONTS, cf.caps);
      if (wideHead.length > 0) warn += "⚠ 머리 높이에 넓은 것(모자·의자·손 등)이 같이 있는 사진 " + wideHead.length + "장 (" + wideHead.join(", ") +
        ") — 머리가 작게 나왔을 수 있어요. 사진을 바꾸거나 Illustrator 에서 키우세요.\n";
      check = "확인: 칼선 = 카드 바깥선" + (design.key === "DIECUT" ? "(사진 윤곽 + 이름 판)" : "") + " / 머리가 창 안에서 잘리지 않았는지 / 이름이 띠·판 안에 들어갔는지.";
    } else if (oval) {
      body =
        "사이즈: " + opt.sizeMm + "mm (" + _sizeTag(opt.sizeMm) + ") = 칼선 폭  /  타원 " +
          (W / MM_TO_PT).toFixed(1) + " × " + (OVAL.h * W / MM_TO_PT).toFixed(1) + "mm  /  흰 테두리 " + BORDER_MM + "mm\n" +
        "아래 문구: " + (_trim(_composeHangulNFC(opt.line || "")) || "—") + "  /  대문자 " + capMm.toFixed(1) + "mm" +
          (fitNote ? ("  /  " + fitNote) : "") + "\n" +
        "서체: " + of.script.spec.name + " (Merry) · " + of.serif.spec.name + " (Christmas · 아래 문구)\n" +
        "색: 레드 #" + OVAL_COLORS.red + " · 크림 #" + OVAL_COLORS.cream + " (참고 이미지)\n";
      warn = _fontWarn(OVAL_SCRIPT_FONTS, of.script) + _fontWarn(OVAL_FONTS, of.serif);
      check = "확인: 칼선 = 흰 테두리 바깥 / 얼굴이 Christmas·아래 문구에 닿지 않는지 / 링 두 줄이 고르게 보이는지.";
    } else if (merry) {
      body =
        "사이즈: " + opt.sizeMm + "mm (" + _sizeTag(opt.sizeMm) + ") = 칼선 폭  /  칼선 " + opt.sizeMm + " × " +
          (cutH / MM_TO_PT).toFixed(1) + "mm  /  레터링·리본·흰 테두리 = " + MERRY_ART + "\n" +
        "이름: " + (_merryNameText(opt.name) || "—") + "  /  서체 " + nf.spec.name + "  /  대문자 " + capMm.toFixed(1) + "mm" +
          (fitNote ? ("  /  " + fitNote) : "") + "\n" +
        "모자: " + MERRY_HAT + " — 얼굴 폭에 맞춰 얹었어요 (따로 있는 그림이라 손으로 옮기기 쉬워요)\n";
      warn = _fontWarn(MERRY_NAME_FONTS, nf);
      check = "확인: 칼선 = 흰 테두리 바깥 / 모자가 머리에 맞게 얹혔는지 / 이름이 리본 안에 들어갔는지.";
    } else {
      body =
        "사이즈: " + opt.sizeMm + "mm (" + _sizeTag(opt.sizeMm) + ") = 칼선 폭  /  하트 그림 " +
          (W / MM_TO_PT).toFixed(1) + "mm  /  " + BORDER_OPTIONS[opt.border] + "\n" +
        "이름: " + (_trim(_composeHangulNFC(opt.name || "")).toUpperCase() || "—") + "  /  서체 " + nf.spec.name + "  /  대문자 " + capMm.toFixed(1) + "mm" +
          (fitNote ? ("  /  " + fitNote) : "") + "\n" +
        "색: " + COLOR_MODE_OPTIONS[opt.colorMode] + "  /  사진 테두리: " + PHOTO_EDGES[opt.photoEdge || 0].label +
          (PHOTO_EDGES[opt.photoEdge || 0].fill ? " " + opt.photoEdgeMm + "mm · " + PHOTO_EDGE_SMOOTH[opt.photoEdgeSmooth].label : "") + "\n";
      warn = _fontWarn(NAME_FONTS, nf);
      var missList = [];
      for (var mk in edgeMiss) if (edgeMiss.hasOwnProperty(mk)) missList.push(mk);
      if (missList.length > 0) warn += "⚠ 누끼 윤곽(_sil)이 없어 사진 테두리를 못 그린 사진 " + missList.length + "장 (" + missList.join(", ") + ")\n";
      check = "확인: 칼선 = 흰 테두리 바깥 / 얼굴이 하트 안에 여백 두고 들어갔는지 / 이름이 턱에 붙지 않는지.";
    }
    var what = oval ? "아래 문구" : "이름";
    var whatObj = oval ? "아래 문구를" : "이름을";
    var dsgWord = "하트는";
    if (oval) dsgWord = "오벌은";
    if (merry) dsgWord = "MERRY 는";
    if (santa) dsgWord = "산타는";
    if (holiday) dsgWord = "홀리데이 카드는";
    if (notFace.length > 0) warn += "⚠ 얼굴 누끼가 아닌 사진 " + notFace.length + "장 (" + notFace.join(", ") + ") — " +
      dsgWord + " 머리만 오린 사진용이라 작게 떠 보일 수 있어요.\n";
    if (noSil > 0) warn += "⚠ _sil 없는 사진 " + noSil + "장 — 이미지 전체를 피사체로 봤어요 (여백 생길 수 있음)\n";
    if (minFontPt > 0 && minFontPt < LEGIBILITY_MIN_PT)
      warn += "⚠ " + what + " 글자가 " + minFontPt.toFixed(1) + "pt 까지 줄었습니다 — " + whatObj + " 줄이거나 사이즈를 올리세요.\n";
    if (oval && capMm > 0 && capMm < OVAL_LINE.minCapMm - 0.05)
      warn += "⚠ 아래 문구 대문자 " + capMm.toFixed(1) + "mm — 작아서 인쇄가 뭉갤 수 있어요. 문구를 줄이거나 사이즈를 올리는 게 좋아요.\n";
    if (!oval && !merry && !card && !typo && capMm > 0 && capMm < NAME_ARC.minCapMm - 0.05)
      warn += "⚠ 이름 대문자 " + capMm.toFixed(1) + "mm — " + NAME_ARC.minCapMm + "mm 아래는 인쇄가 뭉갤 수 있어요 (긴 이름이라 줄였어요). 사이즈를 올리는 게 좋아요.\n";

    _report(
      "완료: 크리스마스 " + design.label + "\n\n" +
      body +
      "격자: " + cols + "×" + rows + " = " + cells.length + " 칸  /  선택 사진 " + sel.length + "장\n" +
      "배치: " + placed + "개" + (failed > 0 ? ("  (실패 " + failed + " — " + firstErr + ")") : "") + "\n" +
      warn +
      "헤더: " + (opt.customerName || "—") + " 주입 완료  /  템플릿: " + TEMPLATE_NAME + "\n\n" +
      (savedPath ? ("저장: " + savedPath) :
                   ("저장 실패: " + (saveErr || "unknown") + " — 직접 저장하세요.")) + "\n\n" +
      check
    );
  }

  function _sceneSnowLabel(key) {
    for (var i = 0; i < SCENE_SNOWS.length; i++) if (SCENE_SNOWS[i].key === key) return SCENE_SNOWS[i].label;
    return SCENE_SNOWS[0].label;
  }

  // 장면 좌우 요약 — "사진 오른쪽 3장 · 왼쪽 2장 (하린_72 …)"
  function _sceneSideText(opt, sel) {
    var lefts = [], n = 0;
    for (var i = 0; i < sel.length; i++) {
      if (_sceneSide(opt, sel[i].base) === "L") lefts.push(sel[i].base); else n++;
    }
    var lw = "머리 폭 " + Math.round(SCENE.headWL * 100) + "% · 위 " + Math.round(SCENE.subjTopL * 100) + "%";
    if (lefts.length === 0) return "사진 전부 오른쪽";
    if (n === 0) return "사진 전부 왼쪽 (참고 이미지 배치 — " + lw + ")";
    return "사진 오른쪽 " + n + "장 · 왼쪽 " + lefts.length + "장 (" + lefts.join(", ") + " — 참고 이미지 배치, " + lw + ")";
  }

  // 서체 표의 첫 서체를 못 찾았을 때 알림 (없으면 빈 문자열)
  function _fontWarn(list, rf) {
    if (!rf.fallback) return "";
    if (!rf.font) return "⚠ " + list[0].name + " 를 못 찾아 Illustrator 기본 서체로 썼습니다 — Adobe Fonts 에서 켜고 다시 만드세요.\n";
    return "⚠ " + list[0].name + " 를 못 찾아 " + rf.spec.name + " 로 썼습니다 — Adobe Fonts 에서 켜고 다시 만드세요.\n";
  }

  // 칸 왼쪽 위 좌표 목록 (bin 왼쪽 위 기준, x 오른쪽·y 아래). 균일 cellW×cellH 격자, 가운데 정렬.
  function _gridCells(binW, binH, cellW, cellH, gap) {
    var cols = _gridCols(binW, cellW, gap);
    var rows = Math.floor((binH + gap) / (cellH + gap));
    var out = [];
    if (cols < 1 || rows < 1) return out;
    var usedW = cols * cellW + (cols - 1) * gap;
    var usedH = rows * cellH + (rows - 1) * gap;
    var x0 = (binW - usedW) / 2;
    var y0 = (binH - usedH) / 2;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        out.push({ x: x0 + c * (cellW + gap), y: y0 + r * (cellH + gap) });
      }
    }
    return out;
  }

  function _gridCols(binW, cell, gap) {
    return Math.floor((binW + gap) / (cell + gap));
  }


  // ═══════════════════════════════════════════════════════
  //  HEART COMPOSITION
  //  생성 순서가 곧 z-order 다 (새 아이템은 항상 레이어 맨 위).
  //  판 → 하트 → 얼굴 클립 그룹 → 이름 순으로 만든다.
  // ═══════════════════════════════════════════════════════
  // (x0, y0) = 칼선 bbox 왼쪽 위 (Illustrator 좌표, y 위로), D = 칼선 폭.  반환 { fontPt, fit }
  function _composeHeartAt(doc, printLayer, kissLayer, cutSpot, pair, opt, swatch, x0, y0, D, nf) {
    var white = (opt.border === BORDER_WHITE);
    var b = 0;
    if (white) b = BORDER_MM * MM_TO_PT;
    var W  = D - 2 * b;
    var hx = x0 + b, hy = y0 - b;                      // 하트 bbox 왼쪽 위
    var HL = opt.heartLayers;                          // 사진 테두리가 있으면 하위 레이어 (없으면 전부 PrintData)
    var baseLayer = HL ? HL.base : printLayer;

    // ① 판 — 흰 테두리(칼선까지) 또는 블리드(하트 색, 칼선 밖 1mm 까지)
    var plate;
    if (white) {
      plate = _offsetPath(baseLayer, hx, hy, W, b / W);
      _fill(plate, WHITE_HEX);
    } else if (swatch.img) {
      _ginghamClip(doc, baseLayer, swatch, opt, _offsetPath(baseLayer, hx, hy, W, BLEED_MM * MM_TO_PT / W), hx + W / 2, hy - HEART.h * W / 2, W + 2 * BLEED_MM * MM_TO_PT);
    } else {
      plate = _offsetPath(baseLayer, hx, hy, W, BLEED_MM * MM_TO_PT / W);
      _fill(plate, swatch.bg);
    }

    // ② 하트 — 단색, 또는 체크 원단 이미지를 하트로 클립 (블리드면 ①이 이미 칼선 밖까지 깔았다)
    if (!swatch.img) _fill(_heartPath(baseLayer, hx, hy, W), swatch.bg);
    else if (white) _ginghamClip(doc, baseLayer, swatch, opt, _heartPath(baseLayer, hx, hy, W), hx + W / 2, hy - HEART.h * W / 2, W);

    // ③ 얼굴 — 피사체 bbox 를 얼굴 상자에 통째로 담고 상자 가운데. _sil 이 없으면 이미지 전체를 피사체로 본다.
    var art = _placeFace(doc, printLayer, pair, opt, hx + W / 2, hy - (FACE_BOX.top + FACE_BOX.bottom) / 2 * W,
                         FACE_BOX.maxW * W, (FACE_BOX.bottom - FACE_BOX.top) * W);
    // 사진 테두리 — PhotoEdge 레이어에 만들고 하트 모양으로 잘라 둔다 (윤곽이 없으면 건너뛰고 알린다)
    var edges = [];
    if (HL) {
      edges = _photoEdgeItems(doc, HL.edge, pair, art, opt, swatch);
      for (var ei = 0; ei < edges.length; ei++) {
        var trimmed = _unwrapGroup(_pathfinder(doc, [edges[ei], _fill(_heartPath(HL.edge, hx, hy, W), "000000")], "Live Pathfinder Intersect"));
        _fillDeep(trimmed, edges.hex[ei]);
        trimmed.name = (ei === 0) ? "PHOTO_EDGE" : "PHOTO_EDGE_LINE";
        if (ei > 0) trimmed.zOrder(ZOrderMethod.SENDTOBACK);   // 선은 판 아래
      }
    }
    // 하트로 클립 — 모자 챙처럼 넓은 피사체가 흰 테두리·칼선 위로 넘어가지 않게
    var grp = printLayer.groupItems.add();
    art.move(grp, ElementPlacement.PLACEATBEGINNING);
    var clip = _heartPath(printLayer, hx, hy, W);
    clip.move(grp, ElementPlacement.PLACEATBEGINNING);
    clip.clipping = true;
    grp.clipped = true;

    // ④ 이름
    var nm = _addName(printLayer, opt.name, hx, hy, W, swatch.ink, nf, swatch.edge);
    if (edges.miss) nm.edgeMiss = true;

    // 칼선 — 흰 테두리면 테두리 바깥선, 블리드면 하트 윤곽
    var cut;
    if (white) cut = _offsetPath(kissLayer, hx, hy, W, b / W);
    else cut = _heartPath(kissLayer, hx, hy, W);
    _forceCutContourStroke(cut, cutSpot);

    return nm;
  }

  // 사진 테두리 판(+ 선) — 놓인 사진(art) bbox 에 _sil 윤곽을 맞춰 그리고 Offset Path 로 키운다. 반환 = [판, 선] + hex = [판 색, 선 색],
  // 테두리 없음이면 [], 윤곽이 없으면 [] + miss = true
  function _photoEdgeItems(doc, layer, pair, art, opt, swatch) {
    var out = [];
    var spec = PHOTO_EDGES[opt.photoEdge || 0];
    if (!spec || !spec.fill) return out;
    var mm = opt.photoEdgeMm || PHOTO_EDGE_MM[PHOTO_EDGE_MM_DEFAULT];
    var si = pair.silInfo;
    if (!si || !si.outline || si.outline.length < 3) { out.miss = true; return out; }
    var gb = art.geometricBounds, L = gb[0], T = gb[1], pw = gb[2] - gb[0], ph = gb[1] - gb[3];
    doc.activeLayer = layer;
    var subj = layer.pathItems.add();
    for (var i = 0; i < si.outline.length; i++) {
      var q = si.outline[i], pp = subj.pathPoints.add();
      pp.anchor         = [L + q[0] * pw, T - q[1] * ph];
      pp.leftDirection  = [L + q[2] * pw, T - q[3] * ph];
      pp.rightDirection = [L + q[4] * pw, T - q[5] * ph];
      pp.pointType = PointType.CORNER;
    }
    subj.closed = true;
    _fill(subj, "000000");
    var sm = (PHOTO_EDGE_SMOOTH[opt.photoEdgeSmooth] || PHOTO_EDGE_SMOOTH[PHOTO_EDGE_SMOOTH_DEFAULT]).mm;
    var plate;
    if (sm > 0) {                                      // 키웠다 줄이기 — 홈을 메운다
      var big = _offsetFx(doc, subj, (mm + sm) * MM_TO_PT);
      plate = _offsetFx(doc, big, -sm * MM_TO_PT);
      big.remove();
    } else {
      plate = _offsetFx(doc, subj, mm * MM_TO_PT);
    }
    subj.remove();
    out.hex = [spec.fill];
    out.push(_fillDeep(plate, spec.fill));
    if (spec.line) {                                   // 선 = 다듬은 판 바깥
      out.hex.push(swatch.line || swatch.ink);
      out.push(_fillDeep(_offsetFx(doc, plate, spec.line * MM_TO_PT), swatch.line || swatch.ink));
    }
    return out;
  }

  // 확장 결과가 하나만 든 그룹이면 그룹을 풀어 안의 패스를 돌려준다 (PhotoEdge 레이어를 고르면 바로 패스가 잡히게)
  function _unwrapGroup(item) {
    while (item.typename === "GroupItem" && item.pageItems.length === 1) {
      var child = item.pageItems[0];
      child.move(item, ElementPlacement.PLACEBEFORE);
      item.remove();
      item = child;
    }
    return item;
  }

  // 확장 결과(패스·컴파운드·그룹)를 통째로 칠한다
  function _fillDeep(item, hex) {
    if (item.typename === "PathItem") return _fill(item, hex);
    if (item.typename === "CompoundPathItem") {
      for (var i = 0; i < item.pathItems.length; i++) _fill(item.pathItems[i], hex);
    } else if (item.typename === "GroupItem") {
      for (var k = 0; k < item.pageItems.length; k++) _fillDeep(item.pageItems[k], hex);
    }
    return item;
  }

  // 체크 원단 이미지 한 장을 (cx, cy) 가운데 정사각(span × GINGHAM_IMG_K)으로 놓고 clipPath 로 자른다. clipPath 는 만들어서 넘긴다.
  function _ginghamClip(doc, layer, swatch, opt, clipPath, cx, cy, span) {
    var f = _templateFile(swatch.img);
    if (!f) throw new Error("체크 원단 이미지가 없어요: templates/" + swatch.img);
    doc.activeLayer = layer;
    var img = layer.placedItems.add();
    img.file = f;
    var s = span * GINGHAM_IMG_K;
    img.width = s;
    img.height = s;
    img.left = cx - s / 2;
    img.top = cy + s / 2;
    var art = img;
    if (opt.embed) {
      var pL = img.left, pT = img.top;
      img.embed();
      art = _findEmbeddedNear(layer, pL, pT, s, s);
      if (!art) throw new Error("embed 재탐색 실패 (" + swatch.img + ")");
    }
    var grp = layer.groupItems.add();
    art.move(grp, ElementPlacement.PLACEATBEGINNING);
    clipPath.move(grp, ElementPlacement.PLACEATBEGINNING);
    clipPath.clipping = true;
    grp.clipped = true;
    return grp;
  }

  // 얼굴 누끼를 상자(boxW × boxH, 가운데 bcx·bcy — y 위로)에 — 피사체 bbox(_sil) 를 통째로 담고 가운데.
  // _sil 이 없으면 이미지 전체를 피사체로 본다. 반환 = 놓인 사진 (embed 면 다시 찾은 아이템)
  // geo (선택) = { bottom: y } 면 상자 가운데 대신 피사체 아래(턱)를 bottom 에 맞추고,
  // 돌려받을 때 geo.w · geo.h · geo.cx · geo.top 에 놓인 피사체 bbox 를 채운다 (MERRY 모자 자리 계산용).
  function _placeFace(doc, printLayer, pair, opt, bcx, bcy, boxW, boxH, geo) {
    doc.activeLayer = printLayer;
    var photo = printLayer.placedItems.add();
    photo.file = pair.clean;
    var iw = photo.width, ih = photo.height;
    var fw = 1, fh = 1, fcx = 0.5, fcy = 0.5;
    if (pair.silInfo) {
      fw  = pair.silInfo.wFrac;
      fh  = pair.silInfo.hFrac;
      fcx = pair.silInfo.centerXFrac;
      fcy = pair.silInfo.centerYFrac;
    }
    var pw = Math.min(boxW / fw, boxH / (fh * (ih / iw)));
    var ph = pw * (ih / iw);
    photo.width = pw;
    photo.height = ph;
    if (geo && geo.bottom != null) bcy = geo.bottom + fh * ph / 2;   // 피사체 아래 = bottom (y 위로)
    photo.left = bcx - fcx * pw;                       // fcx/fcy = 이미지 왼쪽 위 기준 피사체 중심 분율
    photo.top  = bcy + fcy * ph;
    if (geo) { geo.w = fw * pw; geo.h = fh * ph; geo.cx = bcx; geo.top = bcy + fh * ph / 2; }

    var art = photo;
    if (opt.embed) {
      var pL = photo.left, pT = photo.top, pW = photo.width, pH = photo.height;
      photo.embed();
      art = _findEmbeddedNear(printLayer, pL, pT, pW, pH);
      if (!art) throw new Error("embed 재탐색 실패 (" + pair.base + ")");
    }
    return art;
  }


  // ═══════════════════════════════════════════════════════
  //  OVAL COMPOSITION (참고 3번)
  //  생성 순서가 곧 z-order — 흰 판 → 타원 4겹 → 얼굴 클립 그룹 → 글자 → 칼선(KissCut).
  // ═══════════════════════════════════════════════════════
  // (x0, y0) = 칼선 bbox 왼쪽 위 (Illustrator 좌표, y 위로), D = 칼선 폭. of = { script, serif } 서체.  반환 { fontPt, fit }
  function _composeOvalAt(doc, printLayer, kissLayer, cutSpot, pair, opt, x0, y0, D, of) {
    var b = BORDER_MM * MM_TO_PT;
    var W = D - 2 * b, H = OVAL.h * W;
    var rx = W / 2, ry = H / 2;
    var cx = x0 + D / 2, cy = y0 - b - ry;              // 타원 중심
    var top = cy + ry;                                 // 타원 위 (W 단위 표의 0)

    // ① 흰 판 (칼선 크기)
    _fill(_ellipse(printLayer, cx, cy, rx + b, ry + b), WHITE_HEX);
    // ② 타원 4겹 — 레드(바깥 링) → 크림 → 레드(안쪽 링) → 크림. 겹친 채움이라 선 두께·정렬에 안 흔들린다
    var d1 = OVAL.ring1 * W, d2 = (OVAL.ring1 + OVAL.gap) * W, d3 = (OVAL.ring1 + OVAL.gap + OVAL.ring2) * W;
    _fill(_ellipse(printLayer, cx, cy, rx, ry), OVAL_COLORS.red);
    _fill(_ellipse(printLayer, cx, cy, rx - d1, ry - d1), OVAL_COLORS.cream);
    _fill(_ellipse(printLayer, cx, cy, rx - d2, ry - d2), OVAL_COLORS.red);
    _fill(_ellipse(printLayer, cx, cy, rx - d3, ry - d3), OVAL_COLORS.cream);

    // ③ 얼굴 — 얼굴 상자에 통째로, 안쪽 크림 타원으로 클립 (머리카락이 링 위로 넘어가지 않게)
    var art = _placeFace(doc, printLayer, pair, opt, cx, top - (OVAL_FACE.top + OVAL_FACE.bottom) / 2 * W,
                         OVAL_FACE.maxW * W, (OVAL_FACE.bottom - OVAL_FACE.top) * W);
    var grp = printLayer.groupItems.add();
    art.move(grp, ElementPlacement.PLACEATBEGINNING);
    var clip = _ellipse(printLayer, cx, cy, rx - d3, ry - d3);
    clip.move(grp, ElementPlacement.PLACEATBEGINNING);
    clip.clipping = true;
    grp.clipped = true;

    // ④ 글자 — Merry · Christmas 는 잉크 가운데, 아래 문구는 원호
    _addCenteredText(printLayer, "Merry", of.script.font, OVAL_MERRY.size * W, 0, cx, top - OVAL_MERRY.base * W, OVAL_COLORS.red);
    _addCenteredText(printLayer, "Christmas", of.serif.font, OVAL_TITLE.xh * W / of.serif.spec.xh, of.serif.spec.track,
                     cx, top - OVAL_TITLE.base * W, OVAL_COLORS.red);
    var ln = _addOvalLine(printLayer, opt.line, cx, top - OVAL_LINE.cy * W, W, OVAL_COLORS.red, of.serif);

    // 칼선 — 흰 테두리 바깥 타원
    _forceCutContourStroke(_ellipse(kissLayer, cx, cy, rx + b, ry + b), cutSpot);
    return ln;
  }

  // 축 정렬 타원 (중심·반지름, y 위로) — Illustrator 기본 타원 (4점 베지어)
  function _ellipse(container, cx, cy, rx, ry) {
    return container.pathItems.ellipse(cy + ry, cx - rx, 2 * rx, 2 * ry);
  }

  // point text — 기준선 baseY, 잉크(윤곽) 가운데가 cx 에 오게. 자간·글자 모양 때문에 글자 상자 가운데 ≠ 잉크 가운데라
  // 임시 윤곽 사본의 bounds 로 잰 만큼 옮긴다 (사본은 지운다 — 본 글자는 편집 가능한 채로)
  function _addCenteredText(layer, text, font, size, track, cx, baseY, hex) {
    var tf = layer.textFrames.pointText([cx, baseY]);
    tf.contents = text;
    var ca = tf.textRange.characterAttributes;
    if (font) ca.textFont = font;
    ca.size = size;
    ca.tracking = Math.round(track);   // 자간은 정수(1/1000 em)만 받는다
    ca.fillColor = _hexToRGB(hex);
    ca.strokeWeight = 0;
    try { tf.textRange.paragraphAttributes.justification = Justification.CENTER; } catch (eJ) {}
    var ol = tf.duplicate().createOutline();
    var bb = ol.geometricBounds;
    ol.remove();
    tf.translate(cx - (bb[0] + bb[2]) / 2, 0);
    return tf;
  }

  // 아래 문구 — 원호 위 pathText (_addName 과 같은 방향: θ 증가 190°→350°, 글자 위쪽이 원 중심).
  // 서체 표 자간(lineTrack)으로 원본 길이. 최대 반각(maxDeg)을 넘으면 자간(trackMin 까지) → 크기 순으로 줄인다.  반환 { fontPt, fit }
  function _addOvalLine(layer, rawText, cx, cy, W, hex, sf) {
    var text = _trim(_composeHangulNFC(String(rawText || "")));
    if (!text) return { fontPt: 0, fit: "" };
    var fs = OVAL_LINE.xh * W / sf.spec.xh;
    var track = sf.spec.lineTrack;
    var r = OVAL_LINE.r * W;
    var maxLen = r * 2 * OVAL_LINE.maxDeg * Math.PI / 180;
    var fit = "";
    var w0 = _probeWidth(layer, text, sf.font, fs, track);
    if (w0 > maxLen && w0 > 0) {
      var gaps = Math.max(1, text.length - 1);
      var t1 = track - (w0 - maxLen) / gaps * 1000 / fs;
      if (t1 >= OVAL_LINE.trackMin) {
        track = t1;
        fit = "긴 문구 — 자간 " + Math.round(track);
      } else {
        track = OVAL_LINE.trackMin;
        var w1 = _probeWidth(layer, text, sf.font, fs, track);
        if (w1 > maxLen) fs = fs * maxLen / w1;
        fit = "긴 문구 — 자간 " + track + " · 글자 " + fs.toFixed(1) + "pt";
      }
    }
    var arc = _arcPath(layer, cx, cy, r, 190, 350);
    var frame = layer.textFrames.pathText(arc);
    try { frame.move(layer, ElementPlacement.PLACEATBEGINNING); } catch (eMove) {}
    frame.contents = text;
    var rng = frame.textRange;
    if (sf.font) rng.characterAttributes.textFont = sf.font;
    rng.characterAttributes.size = fs;
    rng.characterAttributes.tracking = Math.round(track);
    rng.characterAttributes.fillColor = _hexToRGB(hex);
    rng.characterAttributes.strokeWeight = 0;
    try { rng.paragraphAttributes.justification = Justification.CENTER; } catch (eJ) {}
    _applyHangulFontOverride(frame, _resolveHangulFont());
    return { fontPt: fs, fit: fit };
  }


  // ═══════════════════════════════════════════════════════
  //  MERRY COMPOSITION (참고 2번)
  //  XM_FRAME 을 칸마다 복제해 칼선 폭 = D 로 줄이고, 크림으로 클립한 [얼굴 · 모자] 를 레터링 바로 위에,
  //  이름을 맨 위에 넣는다. XM_CUT 은 KissCut 레이어로 옮겨 칼선이 된다.
  // ═══════════════════════════════════════════════════════
  // 그림 문서를 열고 (시트 문서를 다시 활성으로) XM_FRAME · 모자 파일을 돌려준다. 없으면 멈춘다.
  function _openMerryArt(sheetDoc) {
    var artF = _templateFile(MERRY_ART), hatF = _templateFile(MERRY_HAT);
    if (!artF || !hatF) {
      throw new Error("templates/" + MERRY_ART + " · " + MERRY_HAT + " 가 없습니다 — scripts/art_library/build_xmas_merry.jsx 로 만든다");
    }
    var art = _openArtDoc(artF);
    var frame;
    try { frame = art.groupItems.getByName("XM_FRAME"); }
    catch (eF) { throw new Error(MERRY_ART + " 에 그룹 XM_FRAME 이 없습니다"); }
    app.activeDocument = sheetDoc;
    return { frame: frame, hat: hatF };
  }

  // 그림 문서를 연다 (2026-12-05). 운영자가 같은 그림 .ai 를 이미 열어 고치는 중이면 app.open 은 새로 열지 않고
  // **그 문서**를 돌려준다 (Illustrator 2026 재현) — 예전엔 그걸 _closeArtDocs 가 저장 없이 닫아 고친 내용이 날아갔다.
  // 그림 문서에서는 복제만 하므로 이미 열려 있던 문서는 그대로 쓰고 닫지 않는다(ART_DOCS 에 안 넣는다).
  // 새로 연 문서는 돌려받은 핸들 대신 경로로 다시 찾는다 (app.open 이 엉뚱한 핸들을 준 적이 있다, 2026-11-05).
  function _openArtDoc(f) {
    var had = _openDocByPath(f);
    if (had) return had;
    app.open(f);
    var d = _openDocByPath(f);
    if (!d) throw new Error(File.decode(f.name) + " 를 열었는데 문서를 못 찾았습니다");
    ART_DOCS.push(d);
    return d;
  }

  // 열린 문서 중 파일 경로가 f 인 것 (한글 경로는 NFD/NFC 가 섞여 들어오므로 둘 다 NFC 로 맞춰 비교)
  function _openDocByPath(f) {
    var want = _composeHangulNFC(String(f.fsName)), nm = File.decode(f.name);
    for (var i = app.documents.length - 1; i >= 0; i--) {
      try {
        var d = app.documents[i];
        if (d.name === nm && _composeHangulNFC(String(d.fullName.fsName)) === want) return d;
      } catch (eDoc) {}
    }
    return null;
  }

  function _closeArtDocs() {
    for (var i = 0; i < ART_DOCS.length; i++) {
      try { ART_DOCS[i].close(SaveOptions.DONOTSAVECHANGES); } catch (e) {}
    }
    ART_DOCS = [];
  }

  // templates/<name> (스크립트 옆 또는 한 단계 위) — 없으면 null (대화창 없이)
  function _templateFile(name) {
    var scriptDir = (new File($.fileName)).parent;
    var cands = [scriptDir.fsName + "/templates/" + name, scriptDir.parent.fsName + "/templates/" + name];
    for (var i = 0; i < cands.length; i++) {
      var f = new File(cands[i]);
      if (f.exists) return f;
    }
    return null;
  }

  // (x0, y0) = 칼선 bbox 왼쪽 위 (y 위로), D = 칼선 폭. mf = _openMerryArt 결과, nf = 이름 서체.  반환 { fontPt, fit }
  function _composeMerryAt(doc, printLayer, kissLayer, cutSpot, pair, opt, x0, y0, D, mf, nf) {
    var M = MERRY, s = D / M.cutW;
    function X(u) { return x0 + (u - M.cutL) * s; }   // 그림 단위 (y 아래) → 시트 (y 위)
    function Y(v) { return y0 - (v - M.cutT) * s; }
    app.activeDocument = doc;
    doc.activeLayer = printLayer;

    // ① 프레임 — 다른 문서에서는 레이어로만 복제된다 (그룹 안으로 바로 넣으면 MRAP 오류)
    var fr = mf.frame.duplicate(printLayer, ElementPlacement.PLACEATBEGINNING);
    fr.resize(s * 100, s * 100, true, true, true, true, s * 100, Transformation.TOPLEFT);
    var gb = fr.geometricBounds;                       // 프레임 경계 = 칼선 경계 (칼선이 가장 바깥 도형)
    fr.translate(x0 - gb[0], y0 - gb[1]);
    var cut = fr.pageItems.getByName("XM_CUT");
    var cream = fr.pageItems.getByName("XM_CREAM");
    var letters = fr.pageItems.getByName("XM_LETTERING");

    // ② 얼굴 — 피사체 bbox 를 상자에 통째로, 턱 = CHRISTMAS 위에서 높이의 chinK
    var geo = { bottom: Y(M.cTop + M.chinK * M.cH) };
    var face = _placeFace(doc, printLayer, pair, opt, X(M.x0 + M.faceCx * M.cw), 0,
                          M.faceWMax * M.cw * s, M.faceH * M.cw * s, geo);

    // ③ 모자 — 띠 폭 = 얼굴 폭 × hatBrimK, 띠 아래 꼭대기 = 얼굴 위에서 hatApexY 아래 · 가운데에서 hatApexX 오른쪽
    var k = M.hatBrimK * geo.w / M.hatBrimPx;          // pt / 그림 px
    var ax = geo.cx + M.hatApexX * geo.w, ay = geo.top - M.hatApexY * geo.h;
    var hat = printLayer.placedItems.add();
    hat.file = mf.hat;
    hat.width = M.hatPxW * k;
    hat.height = M.hatPxH * k;
    hat.left = ax - M.hatApexPxX * k;
    hat.top = ay + M.hatApexPxY * k;
    var hatArt = hat;
    if (opt.embed) {
      var hL = hat.left, hT = hat.top, hW = hat.width, hH = hat.height;
      hat.embed();
      hatArt = _findEmbeddedNear(printLayer, hL, hT, hW, hH);
      if (!hatArt) throw new Error("모자 embed 재탐색 실패");
    }

    // ④ 얼굴·모자를 크림으로 클립 → 레터링 바로 위 (리본 뒤)
    var grp = printLayer.groupItems.add();
    face.move(grp, ElementPlacement.PLACEATBEGINNING);
    hatArt.move(grp, ElementPlacement.PLACEATBEGINNING);
    var clip = cream.duplicate(grp, ElementPlacement.PLACEATBEGINNING);
    clip.clipping = true;
    grp.clipped = true;
    grp.move(letters, ElementPlacement.PLACEBEFORE);

    // ⑤ 이름 — 리본 가운데
    var nm = _addMerryName(printLayer, opt.name, X(M.nameX), Y(M.nameBase), s, nf);
    if (nm.frame) nm.frame.move(fr, ElementPlacement.PLACEATBEGINNING);

    // 칼선 — XM_CUT 을 KissCut 레이어로
    cut.move(kissLayer, ElementPlacement.PLACEATBEGINNING);
    _forceCutContourStroke(cut, cutSpot);
    return { fontPt: nm.fontPt, fit: nm.fit };
  }

  // 리본 이름 — 첫 글자만 대문자 (참고 "Olivia"), 나머지는 쓴 그대로
  function _merryNameText(raw) {
    var t = _trim(_composeHangulNFC(String(raw || "")));
    if (!t) return "";
    return t.charAt(0).toUpperCase() + t.substring(1);
  }

  // point text 가운데 정렬 — 기준선 baseY. 리본 폭(nameMaxW)을 넘으면 글자 크기를 줄인다.  반환 { frame, fontPt, fit }
  function _addMerryName(layer, rawName, cx, baseY, s, nf) {
    var text = _merryNameText(rawName);
    if (!text) return { frame: null, fontPt: 0, fit: "" };
    var fs = MERRY.nameSize * s, maxW = MERRY.nameMaxW * s, fit = "";
    var tf = layer.textFrames.pointText([cx, baseY]);
    tf.contents = text;
    var ca = tf.textRange.characterAttributes;
    if (nf.font) ca.textFont = nf.font;
    ca.size = fs;
    ca.fillColor = _hexToRGB(MERRY_RED);
    ca.strokeWeight = 0;
    try { tf.textRange.paragraphAttributes.justification = Justification.CENTER; } catch (eJ) {}
    _applyHangulFontOverride(tf, _resolveHangulFont());
    var w = tf.geometricBounds[2] - tf.geometricBounds[0];
    if (w > maxW && w > 0) {
      fs = fs * maxW / w;
      tf.textRange.characterAttributes.size = fs;     // geometricBounds 를 읽은 뒤라 핸들을 다시 잡는다 (주소 라벨 함정)
      fit = "긴 이름 — 글자 " + fs.toFixed(1) + "pt";
    }
    return { frame: tf, fontPt: fs, fit: fit };
  }


  // ═══════════════════════════════════════════════════════
  //  사진 카드 A·C·D (2026-10-07 사용자 시안) — 생성 순서가 곧 z-order
  //  A 카드 · C 버건디 카드 = 바탕 → 사진 창 → 사진(창 클립) → 글자 → 이름 띠·이름
  //  D 누끼 + 이름 판 = 크림 모양(칼선과 같은 모양) → 사진(판 가운데 위까지 클립) → 판 → 이름 · 작은 글자
  //  칼선 (KissCut) = A·C 둥근 사각 · D (_sil 윤곽 ∪ 판 여백)
  // ═══════════════════════════════════════════════════════
  function _cardSpec(key) {
    if (key === "CARD") return CARD;
    if (key === "SQUARE") return SQUARE;
    if (key === "DIECUT") return DIECUT;
    return null;
  }

  // (x0, y0) = 칸 왼쪽 위 (y 위로), D = 칸 폭. cf = { script, caps, name } 서체. dieShapes = D 칼선 모양 캐시.  반환 { fontPt, fit }
  function _composeCardAt(doc, printLayer, kissLayer, cutSpot, pair, opt, key, x0, y0, D, cf, dieShapes) {
    var W = D, T = _cardSpec(key), C = CARD_COLORS, H = T.h * W, nm;
    function X(u) { return x0 + u * W; }               // W 단위 (y 아래) → 시트 (y 위)
    function Y(v) { return y0 - v * W; }
    doc.activeLayer = printLayer;

    if (key === "CARD") {
      _fill(_rrect(printLayer, x0, y0, W, H, T.r * W), C.teal);                       // 청록 테두리 = 바깥 판
      var e = T.edge * W;
      _fill(_rrect(printLayer, x0 + e, y0 - e, W - 2 * e, H - 2 * e, (T.r - T.edge) * W), C.cream);
      _fill(_rrect(printLayer, X(T.winL), Y(T.winT), T.winW * W, T.winH * W, T.winR * W), C.panel);
      _cardPhoto(doc, printLayer, pair, opt, T, W, x0, y0, X(T.winL + T.winW / 2) - x0, Y(T.winT + T.winH / 2) - y0, null,
                 _rrect(printLayer, X(T.winL), Y(T.winT), T.winW * W, T.winH * W, T.winR * W));
      _fitCenteredText(printLayer, "Merry Christmas", cf.script, T.titleW * W, X(0.5), Y(T.titleBase), C.teal);
      _bar(printLayer, X(0.5), Y(T.ulY), T.ulW * W, T.ulT * W, C.teal);
      _fill(_rrect(printLayer, X(T.barL), Y(T.barT), T.barW * W, T.barH * W, T.barR * W), C.teal);
      nm = _cardName(printLayer, opt.name, cf.name, T.nameSize * W, T.nameMaxW * W, X(0.5), Y(T.nameBase), C.ink);
      _forceCutContourStroke(_rrect(kissLayer, x0, y0, W, H, T.r * W), cutSpot);
    } else if (key === "SQUARE") {
      _fill(_rrect(printLayer, x0, y0, W, H, T.r * W), C.burgCard);
      _fill(printLayer.pathItems.rectangle(Y(T.winT), X(T.winL), T.winW * W, T.winH * W), C.cream);
      _cardPhoto(doc, printLayer, pair, opt, T, W, x0, y0, X(T.winL + T.winW / 2) - x0, Y(T.winT + T.winH / 2) - y0, null,
                 printLayer.pathItems.rectangle(Y(T.winT), X(T.winL), T.winW * W, T.winH * W));
      _capsText(printLayer, "MERRY CHRISTMAS", cf.caps, T.capsCap * W, T.capsW * W, X(T.capsL), Y(T.capsBase), C.ink, true);
      var lineY = Y(T.capsBase - T.capsCap / 2);
      _bar(printLayer, X((T.lineL + T.lineR) / 2), lineY, (T.lineR - T.lineL) * W, T.lineT * W, C.ink);
      nm = _cardName(printLayer, opt.name, cf.name, T.nameSize * W, T.nameMaxW * W, X(0.5), Y(T.nameBase), C.ink);
      _forceCutContourStroke(_rrect(kissLayer, x0, y0, W, H, T.r * W), cutSpot);
    } else {
      // D — 칼선 모양은 사진마다 한 번 (칸 왼쪽 위 = 0,0 에 숨겨 둔 것을 칸마다 복제해 옮긴다)
      var ds = _diecutShape(doc, printLayer, pair, opt, T, W, dieShapes);
      var cream = ds.shape.duplicate(printLayer, ElementPlacement.PLACEATBEGINNING);
      try { cream.hidden = false; } catch (eH) {}
      cream.translate(x0, y0);
      _fill(cream, C.cream);
      var midY = y0 - (T.plateT + T.plateH / 2) * W;
      _cardPhoto(doc, printLayer, pair, opt, T, W, x0, y0, 0, 0, ds.geo,
                 printLayer.pathItems.rectangle(y0 + W, x0 - W, 3 * W, y0 + W - midY));
      _fill(_rrect(printLayer, X(T.plateL), Y(T.plateT), T.plateW * W, T.plateH * W, T.plateR * W), C.teal);
      var pe = T.plateEdge * W;
      _fill(_rrect(printLayer, X(T.plateL) + pe, Y(T.plateT) - pe, T.plateW * W - 2 * pe, T.plateH * W - 2 * pe, T.plateR * W - pe), C.cream);
      nm = _cardName(printLayer, opt.name, cf.name, T.nameSize * W, T.nameMaxW * W, X(0.5), Y(T.nameBase), C.teal);
      _capsText(printLayer, "MERRY CHRISTMAS", cf.caps, T.capsCap * W, T.capsW * W, X(0.5), Y(T.capsBase), C.teal, false);
      var cut = ds.shape.duplicate(kissLayer, ElementPlacement.PLACEATBEGINNING);
      try { cut.hidden = false; } catch (eH2) {}
      cut.translate(x0, y0);
      _forceCutContourStroke(cut, cutSpot);
    }
    return nm;
  }

  // 사진 자리 (칸 왼쪽 위 = 0,0 · y 위로, W = 칸 폭). 윗몸·전신이고 머리 띠를 쟀으면 머리 띠 폭 = headW · 피사체 위 = subjTop ·
  // 피사체 가운데 x = cx. 아니면 얼굴 상자 faceW × faceH 에 통째로 (가운데 cx·cy, bottom 이 있으면 피사체 아래 = bottom).
  // asp = 사진 세로/가로.  반환 { left, top, w, h }
  function _cardPhotoGeo(pair, opt, T, W, cx, cy, bottom, asp) {
    var st = _shotType(opt, pair.base), si = pair.silInfo;
    if ((st === "upper" || st === "full") && si && si.headWFrac > 0) {
      var hw = T.headW;
      if (st === "full" && T.fullHeadW) hw = T.fullHeadW;   // 전신만 따로 (큰 글자 7~9). 없으면 윗몸과 같다
      var pw = hw * W / si.headWFrac, ph = pw * asp;
      return { left: cx - si.centerXFrac * pw, top: -T.subjTop * W + (si.centerYFrac - si.hFrac / 2) * ph, w: pw, h: ph };
    }
    var fw = 1, fh = 1, fcx = 0.5, fcy = 0.5;
    if (si) { fw = si.wFrac; fh = si.hFrac; fcx = si.centerXFrac; fcy = si.centerYFrac; }
    var pw2 = Math.min(T.faceW * W / fw, T.faceH * W / (fh * asp)), ph2 = pw2 * asp;
    var bcy = cy;
    if (bottom != null) bcy = bottom + fh * ph2 / 2;      // 피사체 아래 = bottom
    return { left: cx - fcx * pw2, top: bcy + fcy * ph2, w: pw2, h: ph2 };
  }

  // 사진을 놓고 clip 으로 자른 그룹을 만든다. geo 가 있으면 그 자리 (D — 칼선 모양과 같은 자리), 없으면 _cardPhotoGeo
  // (cx·cy = 칸 기준 창 가운데). geo 가 함수면 놓은 사진의 비율(높이/폭)을 받아 자리를 돌려준다 (장면 11). 반환 = 클립 그룹
  function _cardPhoto(doc, layer, pair, opt, T, W, x0, y0, cx, cy, geo, clip) {
    doc.activeLayer = layer;
    var photo = layer.placedItems.add();
    photo.file = pair.clean;
    var asp = photo.height / photo.width;
    var g = geo;
    if (typeof g === "function") g = g(asp);          // 장면 11 — 자리가 사진 비율에 따라 정해진다
    if (!g) {
      var bottom = null;
      if (T.faceBottom != null) bottom = -T.faceBottom * W;
      g = _cardPhotoGeo(pair, opt, T, W, cx, cy, bottom, asp);
    }
    photo.width = g.w;
    photo.height = g.h;
    photo.left = x0 + g.left;
    photo.top = y0 + g.top;
    var art = photo;
    if (opt.embed) {
      var pL = photo.left, pT = photo.top, pW = photo.width, pH = photo.height;
      photo.embed();
      art = _findEmbeddedNear(layer, pL, pT, pW, pH);
      if (!art) throw new Error("embed 재탐색 실패 (" + pair.base + ")");
    }
    var grp = layer.groupItems.add();
    art.move(grp, ElementPlacement.PLACEATBEGINNING);
    clip.move(grp, ElementPlacement.PLACEATBEGINNING);
    clip.clipping = true;
    grp.clipped = true;
    return grp;
  }

  // D 칼선 모양 — (_sil 윤곽 중 판 가운데 위) ∪ (판 + 크림 여백). 칸 왼쪽 위 = 0,0 에 만들어 숨겨 두고 사진마다 한 번만.
  // 반환 { shape, geo } (geo = 사진 자리, 윤곽과 같은 자리)
  function _diecutShape(doc, layer, pair, opt, T, W, cache) {
    if (cache[pair.base]) return cache[pair.base];
    var si = pair.silInfo;
    if (!si || !si.outline || si.outline.length < 3) throw new Error("_sil 윤곽이 없어 D 칼선을 못 만들어요 (" + pair.base + ")");
    var geo = _cardPhotoGeo(pair, opt, T, W, 0.5 * W, -0.45 * W, -T.faceBottom * W, si.aspect || 1);
    doc.activeLayer = layer;
    var subj = layer.pathItems.add();
    for (var i = 0; i < si.outline.length; i++) {
      var q = si.outline[i], pp = subj.pathPoints.add();
      pp.anchor         = [geo.left + q[0] * geo.w, geo.top - q[1] * geo.h];
      pp.leftDirection  = [geo.left + q[2] * geo.w, geo.top - q[3] * geo.h];
      pp.rightDirection = [geo.left + q[4] * geo.w, geo.top - q[5] * geo.h];
      pp.pointType = PointType.CORNER;
    }
    subj.closed = true;
    _fill(subj, "000000");
    var grown = _offsetFx(doc, subj, T.border * W);   // 크림 테두리만큼 바깥으로 (라운드)
    subj.remove();
    var midY = -(T.plateT + T.plateH / 2) * W;
    var box = layer.pathItems.rectangle(W, -W, 3 * W, W - midY);   // 칸 위 ~ 판 가운데
    _fill(box, "000000");
    var inter = _pathfinder(doc, [grown, box], "Live Pathfinder Intersect");
    var m = T.margin * W;
    var plate = _rrect(layer, T.plateL * W - m, -T.plateT * W + m, T.plateW * W + 2 * m, T.plateH * W + 2 * m, T.plateR * W + m);
    _fill(plate, "000000");
    var uni = _pathfinder(doc, [inter, plate], "Live Pathfinder Add");
    var outer = _largestPath(uni, layer);
    uni.remove();
    try { outer.hidden = true; } catch (eHid) {}
    cache[pair.base] = { shape: outer, geo: geo };
    return cache[pair.base];
  }

  // ═══════════════════════════════════════════════════════
  //  큰 글자 MERRY CHRISTMAS 7~9 (2026-11-05 사용자 참고 1~3번 + 사용자 SVG) — 생성 순서가 곧 z-order
  //  카드(바탕색, 둥근 사각) → 그림 XT_<key> 복제 [위→아래 CHRISTMAS · 지우개 · 사진 · MERRY · (FRAME)]
  //  칼선 (KissCut) = 카드 바깥 둥근 사각
  // ═══════════════════════════════════════════════════════
  function _typoSpec(key) {
    if (key === "BIGTYPE") return TYPO_RED;
    if (key === "REDBOX") return TYPO_BOX;
    if (key === "OUTLINE") return TYPO_LINE;
    return null;
  }

  // 그림 문서를 한 번 열고 디자인 그룹을 돌려준다 (칸마다 복제). 문서는 _closeArtDocs 가 닫는다
  function _openTypoArt(sheetDoc, key) {
    var artF = _templateFile(TYPO_ART);
    if (!artF) throw new Error("templates/" + TYPO_ART + " 가 없습니다 — scripts/art_library/build_xmas_typo.jsx 로 만든다");
    var art = _openArtDoc(artF);
    var g;
    try { g = art.groupItems.getByName("XT_" + key); }
    catch (eG) { throw new Error(TYPO_ART + " 에 그룹 XT_" + key + " 이 없습니다"); }
    app.activeDocument = sheetDoc;
    return { group: g };
  }

  // (x0, y0) = 카드 왼쪽 위 (y 위로), D = 카드 한 변 = 칼선 폭. ta = _openTypoArt 결과.  반환 { fontPt, fit }
  function _composeTypoAt(doc, printLayer, kissLayer, cutSpot, pair, opt, key, x0, y0, D, ta) {
    var T = _typoSpec(key), C = TYPO_COLORS, W = D, s = D / TYPO_UNIT;
    var bgHex = C[T.bg], ci = T.clipIn * W;
    app.activeDocument = doc;
    doc.activeLayer = printLayer;
    // 사진·지우개를 자르는 모양 — 카드(둥근 사각) 또는 안쪽 테두리 안 사각 (8번)
    function area() {
      if (ci > 0) return printLayer.pathItems.rectangle(y0 - ci, x0 + ci, W - 2 * ci, W - 2 * ci);
      return _rrect(printLayer, x0, y0, W, W, T.r * W);
    }

    // ① 카드
    _fill(_rrect(printLayer, x0, y0, W, W, T.r * W), bgHex);

    // ② 그림 — 다른 문서에서는 레이어로만 복제된다 (그룹 안으로 바로 넣으면 MRAP). 기준 사각 CARD 로 크기·자리를 맞춘다
    var fr = ta.group.duplicate(printLayer, ElementPlacement.PLACEATBEGINNING);
    fr.resize(s * 100, s * 100, true, true, true, true, 100, Transformation.TOPLEFT);
    var card = fr.pageItems.getByName("CARD");
    var cb = card.geometricBounds;
    fr.translate(x0 - cb[0], y0 - cb[1]);
    card.remove();
    _typoPaint(fr, C[T.ink], C[T.fill], false);
    if (T.merryK && T.merryK !== 1) {                   // MERRY 크기 — 위 가운데 고정 (보드는 서버가 SHAPES 로 같은 점을 잰다)
      var mk = T.merryK * 100;
      fr.pageItems.getByName("MERRY").resize(mk, mk, true, true, true, true, mk, Transformation.TOP);
    }
    var xmas = fr.pageItems.getByName("CHRISTMAS");

    // ③ 사진 — 윗몸·전신 = 머리 띠 폭, 얼굴 = 얼굴 상자 (사진 카드 규칙, 칸 기준 가운데 0.5 · faceCy)
    var photo = _cardPhoto(doc, printLayer, pair, opt, T, W, x0, y0, 0.5 * W, -T.faceCy * W, null, area());

    // ④ 지우개 — 사진 아래를 바탕색으로 (fade0 투명 → fade1 바탕색, 그 아래는 바탕색)
    var fade = _typoFade(doc, printLayer, x0, y0 - T.fade0 * W, W, (T.fade1 - T.fade0) * W, y0 - W, bgHex, area());

    // CHRISTMAS 바로 뒤로 (지우개 → 사진 순) — 사진이 MERRY 를 가리고 CHRISTMAS 는 사진을 가린다
    fade.move(xmas, ElementPlacement.PLACEAFTER);
    photo.move(fade, ElementPlacement.PLACEAFTER);

    // 칼선 — 카드 바깥
    _forceCutContourStroke(_rrect(kissLayer, x0, y0, W, W, T.r * W), cutSpot);
    return { fontPt: 1e9, fit: "" };
  }

  // 그림 조각 칠하기 — 이름이 _FILL 로 끝나는 그룹 안 = fill 색, 나머지 = ink 색
  function _typoPaint(item, inkHex, fillHex, inFill) {
    if (item.typename === "GroupItem") {
      var f = inFill || /_FILL$/.test(item.name);
      for (var i = 0; i < item.pageItems.length; i++) _typoPaint(item.pageItems[i], inkHex, fillHex, f);
      return;
    }
    if (item.typename === "CompoundPathItem") {
      for (var j = 0; j < item.pathItems.length; j++) _fill(item.pathItems[j], inFill ? fillHex : inkHex);
      return;
    }
    if (item.typename === "PathItem") _fill(item, inFill ? fillHex : inkHex);
  }

  // 지우개 — 위 top 에서 fh 동안 투명 → hex, 그 아래 bottom 까지 hex. clip 으로 자른 그룹을 돌려준다.
  //   그라데이션은 가로로만 깔리므로 세로로 긴 판(폭 = fh)에 왼쪽 투명 → 오른쪽 hex 를 칠하고 −90° 돌린다 (왼쪽이 위로).
  function _typoFade(doc, layer, left, top, w, fh, bottom, hex, clip) {
    var grp = layer.groupItems.add();
    var g = doc.gradients.add();
    g.type = GradientType.LINEAR;
    g.gradientStops[0].rampPoint = 0;   g.gradientStops[0].color = _hexToRGB(hex); g.gradientStops[0].opacity = 0;
    g.gradientStops[1].rampPoint = 100; g.gradientStops[1].color = _hexToRGB(hex); g.gradientStops[1].opacity = 100;
    var cx = left + w / 2, cy = top - fh / 2;
    var r = grp.pathItems.rectangle(cy + w / 2, cx - fh / 2, fh, w);
    r.stroked = false; r.filled = true;
    var gc = new GradientColor(); gc.gradient = g;
    r.fillColor = gc;
    r.rotate(-90, true, true, true, true, Transformation.CENTER);
    var solidTop = top - fh + 0.2;                     // 그라데이션 끝과 살짝 겹쳐 틈이 안 보이게
    _fill(grp.pathItems.rectangle(solidTop, left, w, solidTop - bottom), hex);
    clip.move(grp, ElementPlacement.PLACEATBEGINNING);
    clip.clipping = true;
    grp.clipped = true;
    return grp;
  }

  // ═══════════════════════════════════════════════════════
  //  장면 11 (2026-11-12 사용자 SVG) — 생성 순서가 곧 z-order: 카드 → 사진(카드로 자름) → 눈 바닥(XC_SNOW_*, 고르면 · 카드로 자름)
  //  → 글자(XC_TEXT) → 그림(XC_FRONT). 사진은 항상 맨 뒤 (11-13 사용자).
  //  칼선 = 카드 바깥 둥근 사각
  // ═══════════════════════════════════════════════════════
  // 그림 문서를 한 번 열고 그룹들을 돌려준다 (칸마다 복제). 눈 바닥은 고른 것만 (snowKey = SCENE_SNOWS key, NONE 이면 없음).
  //   문서는 _closeArtDocs 가 닫는다
  function _openSceneArt(sheetDoc, snowKey) {
    var artF = _templateFile(SCENE_ART);
    if (!artF) throw new Error("templates/" + SCENE_ART + " 가 없습니다 — scripts/art_library/build_xmas_scene.jsx 로 만든다");
    var art = _openArtDoc(artF);
    var names = { text: "XC_TEXT", front: "XC_FRONT", textR: "XC_TEXT_R", frontR: "XC_FRONT_R" }, out = {};
    if (snowKey && snowKey !== "NONE") { names.snow = "XC_SNOW_" + snowKey; names.snowR = "XC_SNOW_" + snowKey + "_R"; }
    for (var k in names) {
      if (!names.hasOwnProperty(k)) continue;
      try { out[k] = art.groupItems.getByName(names[k]); }
      catch (eG) { throw new Error(SCENE_ART + " 에 그룹 " + names[k] + " 이 없습니다 — build_xmas_scene.jsx 로 다시 만든다"); }
    }
    app.activeDocument = sheetDoc;
    return out;
  }

  // 사진 자리 — "L" = 사진 왼쪽 판, 아니면 "R" (사진별 값 > 시트 전체 값 > 오른쪽)
  function _sceneSide(opt, base) {
    var v = opt.sceneSides ? opt.sceneSides[base] : null;
    if (v === "L" || v === "R") return v;
    return (opt.sceneSide === "L") ? "L" : "R";
  }

  // 사진 자리 (스티커 폭 W = 1, 카드 위·왼쪽 = 0, y 아래) — 머리 주석 SCENE 표.  반환 { left, top, w, h }
  function _sceneGeo(pair, opt, asp) {
    var T = SCENE, st = _shotType(opt, pair.base), si = pair.silInfo;
    var cx = T.headCx, hw = T.headW, sTop = T.subjTop, fk = 1;
    if (_sceneSide(opt, pair.base) === "L") {                     // 사진 왼쪽 판 — 참고 이미지처럼 더 크고 높게
      cx = T.headCxL; hw = T.headWL; sTop = T.subjTopL; fk = T.headWL / T.headW;
    }
    var pw, ph, left, top;
    if ((st === "upper" || st === "full") && si && si.headWFrac > 0) {
      pw = hw / si.headWFrac; ph = pw * asp;
      left = cx - si.headCxFrac * pw;
      top = sTop - (si.centerYFrac - si.hFrac / 2) * ph;
      var bottom = top + (si.centerYFrac + si.hFrac / 2) * ph;   // 피사체 아래
      if (bottom < 1 + T.bleed) top += (1 + T.bleed) - bottom;   // 짧은 사진 — 아래를 카드 끝에 맞춘다
      return { left: left, top: top, w: pw, h: ph };
    }
    var fw = 1, fh = 1, fcx = 0.5, fcy = 0.5;
    if (si) { fw = si.wFrac; fh = si.hFrac; fcx = si.centerXFrac; fcy = si.centerYFrac; }
    pw = Math.min(T.faceW * fk / fw, T.faceH * fk / (fh * asp)); ph = pw * asp;
    return { left: cx - fcx * pw, top: 1 + T.bleed - (fcy + fh / 2) * ph, w: pw, h: ph };
  }

  // (x0, y0) = 카드 왼쪽 위 (y 위로), D = 카드 한 변 = 칼선 폭. sc = _openSceneArt 결과.  반환 { fontPt, fit }
  function _composeSceneAt(doc, printLayer, kissLayer, cutSpot, pair, opt, x0, y0, D, sc) {
    var T = SCENE, W = D, rr = T.r * W, left = (_sceneSide(opt, pair.base) === "L");
    app.activeDocument = doc;
    doc.activeLayer = printLayer;
    // 쌓는 순서 (11-13 사용자 "겹치면 항상 사진이 제일 뒤 — 텍스트나 오브젝트가 더 앞"): 카드 → 사진 → 눈 바닥 → 글자 → 그림.
    //   예전엔 글자가 사진 뒤라 머리(모자 챙·거품)가 MERRY·CHRISTMAS 첫 글자를 가렸다. 되돌리지 말 것.
    _fill(_rrect(printLayer, x0, y0, W, W, rr), T.bg);                  // ① 카드 (SVG 바탕색)
    // ② 사진 — 자리는 놓은 사진의 비율로 정한다 (_cardPhoto 가 비율을 재서 넘긴다), 카드 모양으로 자른다
    _cardPhoto(doc, printLayer, pair, opt, null, W, x0, y0, 0, 0, function (asp) {
      var g = _sceneGeo(pair, opt, asp);
      return { left: g.left * W, top: -g.top * W, w: g.w * W, h: g.h * W };
    }, _rrect(printLayer, x0, y0, W, W, rr));
    var snowSrc = left ? sc.snowR : sc.snow;
    if (snowSrc) {                                                      // ③ 눈 바닥 (사진 앞) — 카드 모양으로 자른다
      var sg = _santaPlace(snowSrc, printLayer, W, 1, x0, y0), sgrp = printLayer.groupItems.add();
      sg.move(sgrp, ElementPlacement.PLACEATBEGINNING);
      var sclip = _rrect(printLayer, x0, y0, W, W, rr);
      sclip.move(sgrp, ElementPlacement.PLACEATBEGINNING);
      sclip.clipping = true;
      sgrp.clipped = true;
    }
    _santaPlace(left ? sc.textR : sc.text, printLayer, W, 1, x0, y0);   // ④ 글자 (사진 앞) — REF 폭 = W, 왼쪽 위 = 카드
    _santaPlace(left ? sc.frontR : sc.front, printLayer, W, 1, x0, y0); // ⑤ 그림 (사진 앞)
    _forceCutContourStroke(_rrect(kissLayer, x0, y0, W, W, rr), cutSpot);
    return { fontPt: 1e9, fit: "" };
  }

  // ═══════════════════════════════════════════════════════
  //  리스 12 (2026-11-14 사용자 SVG) — 생성 순서가 곧 z-order: 카드 → 원 바탕 → 사진(원으로 자름) → 리스·리본·글자(XW_FRONT).
  //  사진은 맨 뒤 (11-13 사용자 "겹치면 사진이 제일 뒤"). 칼선 = 카드 바깥 둥근 사각
  // ═══════════════════════════════════════════════════════
  // 그림 문서를 한 번 열고 XW_FRONT 를 돌려준다 (칸마다 복제). 문서는 _closeArtDocs 가 닫는다
  function _openWreathArt(sheetDoc) {
    var artF = _templateFile(WREATH_ART);
    if (!artF) throw new Error("templates/" + WREATH_ART + " 가 없습니다 — scripts/art_library/build_xmas_wreath.jsx 로 만든다");
    var art = _openArtDoc(artF);
    var g;
    try { g = art.groupItems.getByName("XW_FRONT"); }
    catch (eG) { throw new Error(WREATH_ART + " 에 그룹 XW_FRONT 가 없습니다 — build_xmas_wreath.jsx 로 다시 만든다"); }
    app.activeDocument = sheetDoc;
    return { front: g };
  }

  // 사진 자리 (스티커 폭 W = 1, 카드 위·왼쪽 = 0, y 아래) — 머리 주석 WREATH 표.  반환 { left, top, w, h }
  function _wreathGeo(pair, opt, asp) {
    var T = WREATH, st = _shotType(opt, pair.base), si = pair.silInfo;
    if ((st === "upper" || st === "full") && si && si.headWFrac > 0) {
      var pw = T.headW / si.headWFrac, ph = pw * asp;
      var top = T.subjTop - (si.centerYFrac - si.hFrac / 2) * ph;
      var bottom = top + (si.centerYFrac + si.hFrac / 2) * ph;    // 피사체 아래
      var lim = T.cy + T.dr + T.bleed;
      if (bottom < lim) top += lim - bottom;                      // 짧은 사진 — 아래를 원 끝에 맞춘다
      return { left: T.cx - si.headCxFrac * pw, top: top, w: pw, h: ph };
    }
    var fw = 1, fh = 1, fcx = 0.5, fcy = 0.5;
    if (si) { fw = si.wFrac; fh = si.hFrac; fcx = si.centerXFrac; fcy = si.centerYFrac; }
    var pw2 = Math.min(T.faceW / fw, T.faceH / (fh * asp)), ph2 = pw2 * asp;
    return { left: T.cx - fcx * pw2, top: T.cy - fcy * ph2, w: pw2, h: ph2 };
  }

  // (x0, y0) = 카드 왼쪽 위 (y 위로), D = 카드 한 변 = 칼선 폭. wa = _openWreathArt 결과.  반환 { fontPt, fit }
  function _composeWreathAt(doc, printLayer, kissLayer, cutSpot, pair, opt, x0, y0, D, wa) {
    var T = WREATH, W = D, rr = T.r * W;
    var dcx = x0 + T.cx * W, dcy = y0 - T.cy * W, dr = T.dr * W;
    app.activeDocument = doc;
    doc.activeLayer = printLayer;
    _fill(_rrect(printLayer, x0, y0, W, W, rr), T.bg);                 // ① 카드 (SVG 바탕색)
    _fill(_ellipse(printLayer, dcx, dcy, dr, dr), T.disc);             // ② 사진 원 바탕
    _cardPhoto(doc, printLayer, pair, opt, null, W, x0, y0, 0, 0, function (asp) {   // ③ 사진 — 원으로 자른다
      var g = _wreathGeo(pair, opt, asp);
      return { left: g.left * W, top: -g.top * W, w: g.w * W, h: g.h * W };
    }, _ellipse(printLayer, dcx, dcy, dr, dr));
    _santaPlace(wa.front, printLayer, W, 1, x0, y0);                    // ④ 리스·리본·글자 (사진 앞) — REF 폭 = W, 왼쪽 위 = 카드
    _forceCutContourStroke(_rrect(kissLayer, x0, y0, W, W, rr), cutSpot);
    return { fontPt: 1e9, fit: "" };
  }

  // ═══════════════════════════════════════════════════════
  //  홀리데이 카드 13 (2026-11-19 사용자 SVG) — 생성 순서가 곧 z-order:
  //  카드 → 사진(카드 모양으로 자름) → 글자·반짝 선(XH_FRONT) → "With love,"(XH_LOVE) · 이름.
  //  11-21 사용자 "산타에 얼굴 붙이는 작업은 빼고 … 일러스트에선 산타 빼고 나머지만" (HOLIDAY.santaInPhoto) — 사진 = 포토샵에서 합친
  //  산타 통째, 스크립트는 산타 몸(XH_BODY)을 안 그린다. 예전 방식(santaInPhoto = false)은 카드 → 산타 몸 → 얼굴 사진 → … 순서 —
  //  얼굴이 산타 몸 앞 (11-20 사용자 "얼굴이 산타 일러스트보다 앞에 레이어에 있어야"). 칼선 = 카드 바깥 둥근 사각
  // ═══════════════════════════════════════════════════════
  // 그림 문서를 한 번 열고 XH_BODY · XH_FRONT · XH_LOVE 를 돌려준다 (칸마다 복제). 문서는 _closeArtDocs 가 닫는다
  function _openHolidayArt(sheetDoc) {
    var artF = _templateFile(HOLIDAY_ART);
    if (!artF) throw new Error("templates/" + HOLIDAY_ART + " 가 없습니다 — scripts/art_library/build_xmas_holiday.jsx 로 만든다");
    var art = _openArtDoc(artF);
    var names = { body: "XH_BODY", front: "XH_FRONT", love: "XH_LOVE" }, out = {};
    for (var k in names) {
      if (!names.hasOwnProperty(k)) continue;
      try { out[k] = art.groupItems.getByName(names[k]); }
      catch (eG) { throw new Error(HOLIDAY_ART + " 에 그룹 " + names[k] + " 이 없습니다 — build_xmas_holiday.jsx 로 다시 만든다"); }
    }
    app.activeDocument = sheetDoc;
    return out;
  }

  // 사진 자리 (스티커 폭 W = 1, 카드 위·왼쪽 = 0, y 아래) — 머리 주석 HOLIDAY 표. 피사체 bbox 를 headW × headH 상자에 맞추고
  // 가운데 x = cx · 피사체 아래 = chin (얼굴 누끼 · 목까지 누끼 같은 규칙).  반환 { left, top, w, h }
  // santaInPhoto (11-21) 면 상자 = 무대 figW × figH · 가운데 x = figCx · 아래 = figBottom (포토샵에서 합친 산타 통째)
  // named = 이름이 있나 — 없으면 이름 없을 때 무대 (*NoName, 11-24)
  function _holidayGeo(pair, asp, named) {
    var T = HOLIDAY, si = pair.silInfo, fw = 1, fh = 1, fcx = 0.5, fcy = 0.5;
    if (si) { fw = si.wFrac; fh = si.hFrac; fcx = si.centerXFrac; fcy = si.centerYFrac; }
    var bw = T.headW, bh = T.headH, bcx = T.cx, bot = T.chin;
    if (T.santaInPhoto) { var S = _holidayStage(named); bw = S.w; bh = S.h; bcx = S.cx; bot = S.bot; }
    var pw = Math.min(bw / fw, bh / (fh * asp)), ph = pw * asp;
    return { left: bcx - fcx * pw, top: bot - (fcy + fh / 2) * ph, w: pw, h: ph };
  }
  // 바탕색 표 줄 (HOLIDAY_COLORS) — 모르는 key 면 기본
  function _holidayColor(key) {
    for (var i = 0; i < HOLIDAY_COLORS.length; i++) if (HOLIDAY_COLORS[i].key === key) return HOLIDAY_COLORS[i];
    return HOLIDAY_COLORS[HOLIDAY_COLOR_DEFAULT];
  }
  // 그림 조각을 다시 칠한다 — 밝은 조각(크림 글자·선) = C.ink · 어두운 조각(청록 글자 구멍) = C.bg. 문서 색 공간이 RGB 든 CMYK 든
  // 밝기로만 가른다 (그림은 두 색뿐: 크림 FBEACF · 청록 023949). 반환 = [밝은 조각 수, 어두운 조각 수]
  function _holidayRecolor(item, C) {
    var n = [0, 0];
    function walk(it) {
      var t = it.typename, i;
      if (t === "GroupItem") { for (i = 0; i < it.pageItems.length; i++) walk(it.pageItems[i]); return; }
      var paths = [];
      if (t === "CompoundPathItem") { for (i = 0; i < it.pathItems.length; i++) paths.push(it.pathItems[i]); }
      else if (t === "PathItem") paths.push(it);
      if (!paths.length || !paths[0].filled) return;
      var light = _colorLightness(paths[0].fillColor) > 0.5;
      for (i = 0; i < paths.length; i++) { paths[i].filled = true; paths[i].fillColor = _hexToRGB(light ? C.ink : C.bg); }
      n[light ? 0 : 1]++;
    }
    walk(item);
    return n;
  }
  function _colorLightness(c) {                                      // 0 = 검정 · 1 = 흰색 (대략)
    var t = c.typename;
    if (t === "RGBColor") return (c.red + c.green + c.blue) / 765;
    if (t === "CMYKColor") return 1 - Math.min(1, (c.cyan + c.magenta + c.yellow) / 300 + c.black / 100);
    if (t === "GrayColor") return 1 - c.gray / 100;
    if (t === "SpotColor") return _colorLightness(c.spot.color);
    return 1;
  }
  // 산타 무대 (스티커 폭 = 1) — 이름 있을 때 fig* · 없을 때 fig*NoName (11-24)
  function _holidayStage(named) {
    var T = HOLIDAY;
    return named ? { cx: T.figCx, bot: T.figBottom, w: T.figW, h: T.figH }
                 : { cx: T.figCxNoName, bot: T.figBottomNoName, w: T.figWNoName, h: T.figHNoName };
  }
  // 반짝 선을 이름 있을 때 무대 → 이름 없을 때 무대로 옮긴다 (같은 배율 k = 무대 높이 비, 무대 위 가운데 기준 — 머리와 거리 그대로).
  // front = 시트에 놓인 XH_FRONT 복제 (그 안 하위 그룹 SPARK) · (x0, y0) = 카드 왼쪽 위 (y 위로) · W = 카드 폭
  function _holidayMoveSpark(front, x0, y0, W) {
    var S0 = _holidayStage(true), S1 = _holidayStage(false), k = S1.h / S0.h;
    var sp;
    try { sp = front.groupItems.getByName("SPARK"); }
    catch (eS) { throw new Error(HOLIDAY_ART + " 의 XH_FRONT 안에 SPARK 그룹이 없습니다 — build_xmas_holiday.jsx 로 다시 만든다"); }
    var b = sp.geometricBounds;                                         // [L, T, R, B] y 위
    var u = (b[0] - x0) / W, v = (y0 - b[1]) / W;                       // 왼쪽 위 (카드 단위, y 아래)
    var u2 = S1.cx + (u - S0.cx) * k, v2 = (S1.bot - S1.h) + (v - (S0.bot - S0.h)) * k;
    sp.resize(k * 100, k * 100, true, true, true, true, k * 100, Transformation.TOPLEFT);
    var b2 = sp.geometricBounds;
    sp.translate(x0 + u2 * W - b2[0], (y0 - v2 * W) - b2[1]);
  }

  // (x0, y0) = 카드 왼쪽 위 (y 위로), D = 카드 폭 = 칼선 폭. ha = _openHolidayArt 결과 · hf = 이름 서체.  반환 { fontPt, fit }
  function _composeHolidayAt(doc, printLayer, kissLayer, cutSpot, pair, opt, x0, y0, D, ha, hf) {
    var T = HOLIDAY, W = D, H = T.h * W, rr = T.r * W, C = _holidayColor(opt.holidayColor);
    var recolor = (C.bg !== T.bg || C.ink !== T.ink);                  // 그림 원래 색이 아니면 글자·반짝 선·With love 를 다시 칠한다
    app.activeDocument = doc;
    doc.activeLayer = printLayer;
    _fill(_rrect(printLayer, x0, y0, W, H, rr), C.bg);                 // ① 카드 (바탕색 — 기본 = SVG 청록)
    var named = !!_merryNameText(opt.name) || !T.santaInPhoto;         // 이름 없을 때 무대(11-24)는 합친 산타 방식에서만
    if (!T.santaInPhoto) _santaPlace(ha.body, printLayer, W, 1, x0, y0);   // ② 산타 몸 (사진 뒤) — 예전 방식만. 지금은 사진에 산타가 들어 있다 (11-21)
    _cardPhoto(doc, printLayer, pair, opt, null, W, x0, y0, 0, 0, function (asp) {   // ③ 사진 (합친 산타 통째 · 예전 방식 = 얼굴, 몸 앞) — 카드 모양으로 자른다
      var g = _holidayGeo(pair, asp, named);
      return { left: g.left * W, top: -g.top * W, w: g.w * W, h: g.h * W };
    }, _rrect(printLayer, x0, y0, W, H, rr));
    var front = _santaPlace(ha.front, printLayer, W, 1, x0, y0);        // ④ 글자·반짝 선 (사진 앞)
    if (!named) _holidayMoveSpark(front, x0, y0, W);                    //    이름 없으면 반짝 선이 산타를 따라간다 (11-24)
    if (recolor) _holidayRecolor(front, C);                             //    바탕색 (11-24) — 글자 구멍 조각까지
    var nm = { fontPt: 1e9, fit: "" };
    if (_merryNameText(opt.name)) {                                     // ⑤ 이름이 있을 때만 "With love," + 이름
      var love = _santaPlace(ha.love, printLayer, W, 1, x0, y0);
      if (recolor) _holidayRecolor(love, C);
      nm = _cardName(printLayer, opt.name, hf, T.nameSize * W, T.nameMaxW * W, x0 + T.nameCx * W, y0 - T.nameBase * W, C.ink);
    }
    _forceCutContourStroke(_rrect(kissLayer, x0, y0, W, H, rr), cutSpot);
    return nm;
  }

  // ═══════════════════════════════════════════════════════
  //  산타 10 (2026-11-06 사용자 SVG) — 생성 순서가 곧 z-order: 흰 판(칼선 모양) → 얼굴 → 몸 → 모자.  칼선 = 흰 판 바깥선
  // ═══════════════════════════════════════════════════════
  // 그림 문서를 한 번 열고 그룹 넷을 돌려준다 (칸마다 복제). 문서는 _closeArtDocs 가 닫는다
  function _openSantaArt(sheetDoc) {
    var artF = _templateFile(SANTA_ART);
    if (!artF) throw new Error("templates/" + SANTA_ART + " 가 없습니다 — scripts/art_library/build_xmas_santa.jsx 로 만든다");
    var art = _openArtDoc(artF);
    var names = { body: "XS_BODY", hat: "XS_HAT", bodySil: "XS_BODY_SIL", hatSil: "XS_HAT_SIL" }, out = {};
    for (var k in names) {
      if (!names.hasOwnProperty(k)) continue;
      try { out[k] = art.groupItems.getByName(names[k]); }
      catch (eG) { throw new Error(SANTA_ART + " 에 그룹 " + names[k] + " 이 없습니다"); }
    }
    app.activeDocument = sheetDoc;
    return out;
  }

  // 사진·모자 자리 (몸 SVG 단위, 위·왼쪽 = 0, y 아래) — 머리 주석 SANTA 표.
  // 반환 { photo: {left, top, w, h}, hs (모자 단위 → 몸 단위), hatL, hatT, clipT (사진을 자르는 챙 윗선), box: [x0, y0, x1, y1] }
  function _santaGeo(pair) {
    var T = SANTA, si = pair.silInfo, fw = 1, fh = 1, fcx = 0.5, fcy = 0.5, asp = 1;
    if (si) { fw = si.wFrac; fh = si.hFrac; fcx = si.centerXFrac; fcy = si.centerYFrac; asp = si.aspect || 1; }
    var pw = Math.min(T.headW / fw, T.headHMax / (fh * asp)), ph = pw * asp;
    var silW = fw * pw, silH = fh * ph, silTop = T.chin - silH;
    var hs = T.brimK * silW / T.brimArcW;
    var hatL = T.cx - T.brimX * hs, hatT = silTop + T.brimAt * silH - T.brimY * hs;
    var clipT = hatT + T.brimTopY * hs;
    return { photo: { left: T.cx - fcx * pw, top: T.chin - (fcy + fh / 2) * ph, w: pw, h: ph }, hs: hs, hatL: hatL, hatT: hatT, clipT: clipT,
             box: [Math.min(0, hatL, T.cx - silW / 2), Math.min(hatT, clipT), Math.max(T.bodyW, hatL + T.hatW * hs, T.cx + silW / 2), T.bodyH] };
  }

  // 그림 그룹을 복제해 기준 사각 REF 폭 = refUnits × kk, REF 왼쪽 위 = (tx, ty) 에 놓는다 (REF 는 지운다)
  function _santaPlace(src, layer, refUnits, kk, tx, ty) {
    var g = src.duplicate(layer, ElementPlacement.PLACEATBEGINNING);   // 다른 문서 → 레이어로만 (그룹 안으로 바로 넣으면 MRAP)
    var ref = g.pageItems.getByName("REF"), rb = ref.geometricBounds;
    var f = refUnits * kk / (rb[2] - rb[0]) * 100;
    g.resize(f, f, true, true, true, true, f, Transformation.TOPLEFT);
    rb = ref.geometricBounds;
    g.translate(tx - rb[0], ty - rb[1]);
    ref.remove();
    return g;
  }

  // 칼선 모양 — (몸 윤곽 ∪ 모자 윤곽 ∪ 얼굴 윤곽 중 챙 윗선 아래) → 흰 테두리 b + 틈 메우기. 몸 원점 = (0, 0) 에 숨겨 두고 사진마다 한 번
  function _santaCutShape(doc, layer, pair, g, k, b, sa, cache) {
    if (cache[pair.base]) return cache[pair.base].shape;
    var T = SANTA, si = pair.silInfo, P = g.photo;
    if (!si || !si.outline || si.outline.length < 3) throw new Error("_sil 윤곽이 없어 산타 칼선을 못 만들어요 (" + pair.base + ")");
    doc.activeLayer = layer;
    var parts = [_santaPlace(sa.bodySil, layer, T.bodyW, k, 0, 0),
                 _santaPlace(sa.hatSil, layer, T.hatW, g.hs * k, g.hatL * k, -g.hatT * k)];
    var subj = layer.pathItems.add();
    for (var i = 0; i < si.outline.length; i++) {
      var q = si.outline[i], pp = subj.pathPoints.add();
      pp.anchor         = [(P.left + q[0] * P.w) * k, -(P.top + q[1] * P.h) * k];
      pp.leftDirection  = [(P.left + q[2] * P.w) * k, -(P.top + q[3] * P.h) * k];
      pp.rightDirection = [(P.left + q[4] * P.w) * k, -(P.top + q[5] * P.h) * k];
      pp.pointType = PointType.CORNER;
    }
    subj.closed = true;
    _fill(subj, "000000");
    var below = layer.pathItems.rectangle(-g.clipT * k, (P.left - 10) * k, (P.w + 20) * k, (P.top + P.h + 10 - g.clipT) * k);
    _fill(below, "000000");
    parts.push(_pathfinder(doc, [subj, below], "Live Pathfinder Intersect"));
    var uni = _pathfinder(doc, parts, "Live Pathfinder Add");
    var c = T.closeMm * MM_TO_PT;
    var grown = _offsetFx(doc, uni, b + c);
    uni.remove();
    var g1 = _largestPath(grown, layer);
    grown.remove();
    var shrunk = _offsetFx(doc, g1, -c);
    g1.remove();
    var outer = _largestPath(shrunk, layer);
    shrunk.remove();
    try { outer.hidden = true; } catch (eHid) {}
    cache[pair.base] = { shape: outer };
    return outer;
  }

  // (x0, y0) = 칸 왼쪽 위 (y 위로) · cw = 칸 폭 · b = 흰 테두리 · k = pt / 몸 단위 · U = 고른 사진들 bbox 합 (몸 단위).
  // 몸은 칸마다 같은 자리 (U 위·왼쪽 = 칸 안쪽 b) — 사진마다 모자 크기만 다르다.  반환 { fontPt, fit }
  function _composeSantaAt(doc, printLayer, kissLayer, cutSpot, pair, opt, x0, y0, cw, b, k, U, sa, cache) {
    var T = SANTA, g = _santaGeo(pair), P = g.photo;
    var ox = x0 + b - U[0] * k, oy = y0 - b + U[1] * k;   // 몸 (u, v) → (ox + u·k, oy − v·k)
    doc.activeLayer = printLayer;
    var shape = _santaCutShape(doc, printLayer, pair, g, k, b, sa, cache);
    var plate = shape.duplicate(printLayer, ElementPlacement.PLACEATBEGINNING);   // ① 흰 판
    try { plate.hidden = false; } catch (eH) {}
    plate.translate(ox, oy);
    _fill(plate, WHITE_HEX);
    // ② 얼굴 — 챙 윗선 아래만 (몸이 턱 아래를, 모자가 머리 꼭대기를 덮는다)
    var clipTop = oy - g.clipT * k, clipBot = oy - (P.top + P.h) * k - 1;
    _cardPhoto(doc, printLayer, pair, opt, null, 0, ox, oy, 0, 0, { left: P.left * k, top: -P.top * k, w: P.w * k, h: P.h * k },
               printLayer.pathItems.rectangle(clipTop, ox + P.left * k - 1, P.w * k + 2, clipTop - clipBot));
    _santaPlace(sa.body, printLayer, T.bodyW, k, ox, oy);                                  // ③ 몸
    _santaPlace(sa.hat, printLayer, T.hatW, g.hs * k, ox + g.hatL * k, oy - g.hatT * k);   // ④ 모자
    var cut = shape.duplicate(kissLayer, ElementPlacement.PLACEATBEGINNING);
    try { cut.hidden = false; } catch (eH2) {}
    cut.translate(ox, oy);
    _forceCutContourStroke(cut, cutSpot);
    return { fontPt: 1e9, fit: "" };
  }

  // Offset Path 이펙트 (jntp 0 = 라운드 — 캘리그래피 실측) → 확장. 원본은 그대로 두고 확장 결과를 돌려준다
  function _offsetFx(doc, item, ofs) {
    var dup = item.duplicate(item.layer, ElementPlacement.PLACEATEND);
    dup.applyEffect('<LiveEffect name="Adobe Offset Path"><Dict data="R mlim 4 R ofst ' + ofs + ' I jntp 0 "/></LiveEffect>');
    doc.selection = null;
    dup.selected = true;
    app.executeMenuCommand("expandStyle");
    var sel = doc.selection;
    if (!sel || sel.length === 0) throw new Error("Offset Path 확장 실패");
    var res = sel[0];
    doc.selection = null;
    return res;
  }

  // 고른 아이템들을 묶어 패스파인더 이펙트 → 확장. 반환 = 확장 결과 (그룹·패스·컴파운드)
  function _pathfinder(doc, items, cmd) {
    doc.selection = null;
    for (var i = 0; i < items.length; i++) items[i].selected = true;
    app.executeMenuCommand("group");
    app.executeMenuCommand(cmd);
    app.executeMenuCommand("expandStyle");
    var sel = doc.selection;
    if (!sel || sel.length === 0) throw new Error("패스파인더 실패 (" + cmd + ")");
    var res = sel[0];
    doc.selection = null;
    return res;
  }

  // 안에서 넓이가 가장 큰 패스 (바깥 윤곽) 를 레이어로 복제해 돌려준다 — 구멍·떨어진 조각은 버린다
  function _largestPath(item, layer) {
    var paths = [], stack = [item];
    while (stack.length) {
      var it = stack.pop();
      if (it.typename === "PathItem") paths.push(it);
      else if (it.typename === "CompoundPathItem") { for (var j = 0; j < it.pathItems.length; j++) paths.push(it.pathItems[j]); }
      else if (it.typename === "GroupItem") { for (var k = 0; k < it.pageItems.length; k++) stack.push(it.pageItems[k]); }
    }
    var best = null, ba = -1;
    for (var i = 0; i < paths.length; i++) { var a = Math.abs(paths[i].area); if (a > ba) { ba = a; best = paths[i]; } }
    if (!best) throw new Error("칼선 윤곽을 못 찾았어요");
    return best.duplicate(layer, ElementPlacement.PLACEATEND);
  }

  function _rrect(container, left, top, w, h, r) {
    return container.pathItems.roundedRectangle(top, left, w, h, r, r);
  }

  // 가운데 가로 막대 (밑줄·선) — 가운데 cx·cy, 폭 w, 두께 t
  function _bar(layer, cx, cy, w, t, hex) {
    return _fill(layer.pathItems.rectangle(cy + t / 2, cx - w / 2, w, t), hex);
  }

  // 잉크(윤곽) bounds — 임시 윤곽 사본으로 잰다 (사본은 지운다)
  function _inkBounds(tf) {
    var ol = tf.duplicate().createOutline();
    var bb = ol.geometricBounds;
    ol.remove();
    return bb;
  }

  function _pointText(layer, text, rf, size, x, baseY, hex) {
    var tf = layer.textFrames.pointText([x, baseY]);
    tf.contents = text;
    var ca = tf.textRange.characterAttributes;
    if (rf.font) ca.textFont = rf.font;
    ca.size = size;
    ca.fillColor = _hexToRGB(hex);
    ca.strokeWeight = 0;
    try { tf.textRange.paragraphAttributes.justification = Justification.LEFT; } catch (eJ) {}
    return tf;
  }

  // 잉크 폭 = inkW 가 되게 크기를 맞추고 잉크 가운데 = cx (Merry Christmas)
  function _fitCenteredText(layer, text, rf, inkW, cx, baseY, hex) {
    var tf = _pointText(layer, text, rf, inkW / 6, cx, baseY, hex);
    var bb = _inkBounds(tf), w = bb[2] - bb[0];
    if (w > 0) { tf.textRange.characterAttributes.size = (inkW / 6) * inkW / w; bb = _inkBounds(tf); }
    tf.translate(cx - (bb[0] + bb[2]) / 2, 0);
    return tf;
  }

  // 띄운 대문자 — 대문자 높이 capH 로 크기, 잉크 폭 = inkW 가 되게 자간. left 면 잉크 왼쪽 = x, 아니면 잉크 가운데 = x
  function _capsText(layer, text, rf, capH, inkW, x, baseY, hex, left) {
    var size = capH / (rf.spec.cap || 0.66);
    var tf = _pointText(layer, text, rf, size, x, baseY, hex);
    var bb = _inkBounds(tf), w0 = bb[2] - bb[0];
    var track = (inkW - w0) / Math.max(1, text.length - 1) / size * 1000;
    tf.textRange.characterAttributes.tracking = Math.round(track);   // 자간은 정수(1/1000 em)만 받는다
    bb = _inkBounds(tf);
    if (left) tf.translate(x - bb[0], 0);
    else tf.translate(x - (bb[0] + bb[2]) / 2, 0);
    return tf;
  }

  // 이름 — 첫 글자만 대문자 (MERRY 와 같음), 잉크 가운데 = cx. 최대 폭을 넘으면 줄인다.  반환 { fontPt, fit }
  function _cardName(layer, rawName, rf, size, maxW, cx, baseY, hex) {
    var text = _merryNameText(rawName);
    if (!text) return { fontPt: 0, fit: "" };
    var tf = _pointText(layer, text, rf, size, cx, baseY, hex);
    _applyHangulFontOverride(tf, _resolveHangulFont());
    var bb = _inkBounds(tf), w = bb[2] - bb[0], fit = "";
    if (w > maxW && w > 0) {
      size = size * maxW / w;
      tf.textRange.characterAttributes.size = size;   // geometricBounds 를 읽은 뒤라 핸들을 다시 잡는다 (주소 라벨 함정)
      bb = _inkBounds(tf);
      fit = "긴 이름 — 글자 " + size.toFixed(1) + "pt";
    }
    tf.translate(cx - (bb[0] + bb[2]) / 2, 0);
    return { fontPt: size, fit: fit };
  }


  // ═══════════════════════════════════════════════════════
  //  HEART GEOMETRY  (정규화 좌표: 폭 1, y 아래로 → (hx + u·W, hy − v·W))
  // ═══════════════════════════════════════════════════════
  function _heartSegs() {
    var H = HEART;
    var N = [0.5, H.n], P = [H.pkx, 0], E = [1, H.ey], T = [0.5, H.h];
    return [
      [N, [0.5 + H.a1, H.n - H.b1], [H.pkx - H.a2, 0], P],
      [P, [H.pkx + H.a3, 0], [1, H.ey - H.b3], E],
      [E, [1, H.ey + H.b4], [0.5 + H.a5, H.h - H.b5], T]
    ];
  }

  function _mir(p) { return [1 - p[0], p[1]]; }

  function _bz(s, t) {
    var u = 1 - t;
    return [u * u * u * s[0][0] + 3 * u * u * t * s[1][0] + 3 * u * t * t * s[2][0] + t * t * t * s[3][0],
            u * u * u * s[0][1] + 3 * u * u * t * s[1][1] + 3 * u * t * t * s[2][1] + t * t * t * s[3][1]];
  }

  function _bzd(s, t) {
    var u = 1 - t;
    return [3 * u * u * (s[1][0] - s[0][0]) + 6 * u * t * (s[2][0] - s[1][0]) + 3 * t * t * (s[3][0] - s[2][0]),
            3 * u * u * (s[1][1] - s[0][1]) + 6 * u * t * (s[2][1] - s[1][1]) + 3 * t * t * (s[3][1] - s[2][1])];
  }

  function _unit(v) {
    var L = Math.sqrt(v[0] * v[0] + v[1] * v[1]);
    if (L === 0) return [0, 0];
    return [v[0] / L, v[1] / L];
  }

  // 오른쪽 절반은 오목점에서 꼭지로 (화면상 시계 방향) 돈다 → 바깥 법선 = (vy, −vx)  (y 아래 좌표)
  function _offPt(s, t, d) {
    var p = _bz(s, t), v = _unit(_bzd(s, t));
    return [p[0] + d * v[1], p[1] - d * v[0]];
  }

  // 하트 윤곽 — 앵커 N → P(오) → E(오) → T → E(왼) → P(왼). [anchor, left(들어오는 핸들), right(나가는 핸들)]
  function _heartPath(container, hx, hy, W) {
    var S = _heartSegs();
    var pts = [
      [S[0][0],       _mir(S[0][1]), S[0][1]],
      [S[0][3],       S[0][2],       S[1][1]],
      [S[1][3],       S[1][2],       S[2][1]],
      [S[2][3],       S[2][2],       _mir(S[2][2])],
      [_mir(S[2][0]), _mir(S[2][1]), _mir(S[1][2])],
      [_mir(S[1][0]), _mir(S[1][1]), _mir(S[0][2])]
    ];
    var p = container.pathItems.add();
    for (var i = 0; i < pts.length; i++) {
      var pp = p.pathPoints.add();
      pp.anchor         = _map(pts[i][0], hx, hy, W);
      pp.leftDirection  = _map(pts[i][1], hx, hy, W);
      pp.rightDirection = _map(pts[i][2], hx, hy, W);
      pp.pointType = PointType.CORNER;   // 핸들 그대로 보존 (SMOOTH 는 collinear 강제 → 왜곡)
    }
    p.closed = true;
    return p;
  }

  // 하트를 바깥으로 d(하트 폭 대비) 만큼 띄운 닫힌 패스 — 흰 테두리 판·칼선·블리드가 같은 함수.
  // 오목점: 양쪽 갈래가 가운데(x=0.5)에서 만나는 곳까지만 (뾰족한 V) · 꼭지: 반지름 d 원호 (둥글게).
  // 오른쪽 절반을 세그먼트마다 OFFSET_SAMPLES 등분해 점·접선을 구하고 접선 방향 핸들(현의 1/3)로 잇는다. 왼쪽은 거울.
  function _offsetPath(container, hx, hy, W, d) {
    var S = _heartSegs();
    var t0 = 0;
    if (d > 0) {
      var lo = 0, hi = 0.5;   // 첫 세그먼트에서 오프셋 x 가 0.5 를 넘는 t (이분법)
      for (var it = 0; it < 40; it++) {
        var mid = (lo + hi) / 2;
        if (_offPt(S[0], mid, d)[0] < 0.5) lo = mid; else hi = mid;
      }
      t0 = hi;
    }
    var R = [];   // 오른쪽 절반 {p, v} — v = 진행 방향 단위 접선
    for (var si = 0; si < S.length; si++) {
      var ta = 0;
      if (si === 0) ta = t0;
      for (var k = (si === 0 ? 0 : 1); k <= OFFSET_SAMPLES; k++) {
        var t = ta + (1 - ta) * k / OFFSET_SAMPLES;
        R.push({ p: _offPt(S[si], t, d), v: _unit(_bzd(S[si], t)) });
      }
    }
    R[0].p = [0.5, R[0].p[1]];   // 정확히 가운데

    // 노드: anchor + 들어오는/나가는 핸들. 세그먼트(A→B) 마다 A.out, B.in 을 채운다.
    var nodes = [];
    var i, n = R.length;
    for (i = 0; i < n; i++) nodes.push({ p: R[i].p, inH: null, outH: null });
    var tipStart = n;   // 꼭지 원호 다음부터 왼쪽 절반
    for (i = n - 1; i >= 1; i--) nodes.push({ p: _mir(R[i].p), inH: null, outH: null });

    function seg(ai, bi, ta2, tb2, la, lb) {
      var A = nodes[ai], B = nodes[bi];
      A.outH = [A.p[0] + ta2[0] * la, A.p[1] + ta2[1] * la];
      B.inH  = [B.p[0] - tb2[0] * lb, B.p[1] - tb2[1] * lb];
    }
    function dist(a, b2) { var dx = b2[0] - a[0], dy = b2[1] - a[1]; return Math.sqrt(dx * dx + dy * dy); }
    var mt = function (v) { return [v[0], -v[1]]; };   // 거울 쪽을 꼭지→오목점으로 갈 때의 진행 접선

    // 오른쪽 절반 (오목점 → 꼭지)
    for (i = 0; i < n - 1; i++) {
      var L1 = dist(R[i].p, R[i + 1].p) / 3;
      seg(i, i + 1, R[i].v, R[i + 1].v, L1, L1);
    }
    // 꼭지 원호 (중심 T, 반지름 d) — 오른쪽 끝 → 왼쪽 끝. 각 = 바깥 법선 방향
    var vT = R[n - 1].v;
    var th0 = Math.atan2(-vT[0], vT[1]);              // 법선 (vy, −vx) 의 각 (y 아래 좌표)
    var dth = Math.PI - 2 * th0;                      // 거울 쪽 법선까지
    var kArc = (4 / 3) * Math.tan(Math.abs(dth) / 4) * d;
    seg(n - 1, tipStart, vT, mt(vT), kArc, kArc);
    // 왼쪽 절반 (꼭지 → 오목점): 노드 tipStart + j = 거울(R[n-1-j])
    for (i = n - 1; i >= 2; i--) {
      var ai = tipStart + (n - 1 - i), bi = ai + 1;
      var L2 = dist(R[i].p, R[i - 1].p) / 3;
      seg(ai, bi, mt(R[i].v), mt(R[i - 1].v), L2, L2);
    }
    // 마지막: 거울(R[1]) → 오목점(R[0]) — 오목점은 뾰족한 꼭짓점 (들어오는 접선 = 거울 쪽)
    var last = nodes.length - 1;
    var L3 = dist(R[1].p, R[0].p) / 3;
    seg(last, 0, mt(R[1].v), mt(R[0].v), L3, L3);

    var p = container.pathItems.add();
    for (i = 0; i < nodes.length; i++) {
      var pp = p.pathPoints.add();
      pp.anchor         = _map(nodes[i].p, hx, hy, W);
      pp.leftDirection  = _map(nodes[i].inH || nodes[i].p, hx, hy, W);
      pp.rightDirection = _map(nodes[i].outH || nodes[i].p, hx, hy, W);
      pp.pointType = PointType.CORNER;
    }
    p.closed = true;
    return p;
  }

  function _map(q, hx, hy, W) { return [hx + q[0] * W, hy - q[1] * W]; }

  function _fill(item, hex) {
    item.stroked = false;
    item.filled = true;
    item.fillColor = _hexToRGB(hex);
    return item;
  }


  // ═══════════════════════════════════════════════════════
  //  NAME — ∪ 원호 위 pathText (ring.jsx 아랫줄과 같은 방향: θ 증가 210°→330°, 글자 위쪽이 원 중심)
  // ═══════════════════════════════════════════════════════
  function _resolveNameFont() {
    return _resolveFontList(NAME_FONTS);
  }

  // 서체 표 → 위에서부터 Illustrator 에 있는 첫 서체. 하나도 없으면 font = null (기본 서체로 그리고 완료 창이 알린다)
  function _resolveFontList(list) {
    for (var i = 0; i < list.length; i++) {
      try {
        var f = app.textFonts.getByName(list[i].ps);
        return { font: f, spec: list[i], fallback: i > 0 };
      } catch (e) {}
    }
    return { font: null, spec: list[0], fallback: true };
  }

  // 반환 { fontPt, fit } — fit = 길어서 줄인 내용 (완료 창 표시용)
  function _addName(layer, rawName, hx, hy, W, inkHex, nf, edgeHex) {
    var text = _trim(_composeHangulNFC(String(rawName || ""))).toUpperCase();
    if (!text) return { fontPt: 0, fit: "" };
    var capPt = Math.max(NAME_ARC.cap * W, NAME_ARC.minCapMm * MM_TO_PT);
    var fs = capPt / nf.spec.cap;
    var track = nf.spec.track;
    var maxLen = NAME_ARC.maxLen * W;
    var hScale = 100, fit = "";

    // 프로브로 폭 실측 → 자간 → 장평 → 그래도 넘치면 크기 (원본의 넓은 자간은 멋이라 긴 이름이면 먼저 양보)
    var w0 = _probeWidth(layer, text, nf.font, fs, track);
    if (w0 > maxLen && w0 > 0) {
      var gaps = Math.max(1, text.length - 1);
      var perGap = fs * track / 1000;
      var cut = w0 - maxLen;
      var can = gaps * perGap * (1 - NAME_ARC.trackMinK);
      if (cut <= can) {
        track = track - (cut / gaps) * 1000 / fs;
        fit = "긴 이름 — 자간 " + Math.round(track);
      } else {
        track = track * NAME_ARC.trackMinK;
        var w1 = w0 - can;
        var need = 100 * maxLen / w1;
        if (need >= NAME_ARC.minHScale) {
          hScale = need;
          fit = "긴 이름 — 자간 " + Math.round(track) + " · 장평 " + Math.round(hScale) + "%";
        } else {
          hScale = NAME_ARC.minHScale;
          fs = fs * need / NAME_ARC.minHScale;
          fit = "긴 이름 — 자간 " + Math.round(track) + " · 장평 " + hScale + "% · 글자 " + fs.toFixed(1) + "pt";
        }
      }
    }

    var r  = NAME_ARC.r * W;
    var cx = hx + W / 2;
    var cy = hy - (NAME_ARC.low - NAME_ARC.r) * W;     // 원 중심 (기준선 가장 낮은 점에서 r 위)
    var arc = _arcPath(layer, cx, cy, r, 210, 330);
    var frame = layer.textFrames.pathText(arc);
    try { frame.move(layer, ElementPlacement.PLACEATBEGINNING); } catch (eMove) {}
    frame.contents = text;
    var rng = frame.textRange;
    if (nf.font) rng.characterAttributes.textFont = nf.font;
    rng.characterAttributes.size = fs;
    rng.characterAttributes.tracking = Math.round(track);   // 자간은 정수(1/1000 em)만 받는다
    rng.characterAttributes.horizontalScale = hScale;
    rng.characterAttributes.fillColor = _hexToRGB(inkHex);
    rng.characterAttributes.strokeWeight = 0;
    try { rng.paragraphAttributes.justification = Justification.CENTER; } catch (eJ) {}
    _applyHangulFontOverride(frame, _resolveHangulFont());
    // 체크 바탕이면 같은 글자를 뒤에 하나 더 깔고 크림 선을 두른다 — 선이 앞 글자를 먹지 않게 (글자 굵기는 그대로)
    if (edgeHex) {
      var back = frame.duplicate(frame, ElementPlacement.PLACEAFTER);
      var ba = back.textRange.characterAttributes;
      ba.fillColor = _hexToRGB(edgeHex);
      ba.strokeColor = _hexToRGB(edgeHex);
      ba.strokeWeight = fs * NAME_EDGE_K;
    }
    return { fontPt: fs, fit: fit };
  }

  function _probeWidth(layer, text, font, fs, track) {
    var probe = layer.textFrames.pointText([0, 0]);
    probe.contents = text;
    var pa = probe.textRange.characterAttributes;
    if (font) pa.textFont = font;
    pa.size = fs;
    pa.tracking = Math.round(track);
    pa.horizontalScale = 100;
    var pb = probe.geometricBounds;
    probe.remove();
    return pb[2] - pb[0];
  }

  // 원호 베지어. a0 → a1 (도, y-up 수학 좌표). 부호가 곧 진행 방향이다 (ring.jsx _arcPath 그대로).
  function _arcPath(container, cx, cy, r, a0Deg, a1Deg) {
    var a0 = a0Deg * Math.PI / 180;
    var a1 = a1Deg * Math.PI / 180;
    var total = a1 - a0;
    var segs = Math.ceil(Math.abs(total) / (Math.PI / 2));
    if (segs < 1) segs = 1;
    var da = total / segs;
    var k = (4 / 3) * Math.tan(da / 4);

    var p = container.pathItems.add();
    p.filled = false;
    p.stroked = false;
    for (var i = 0; i <= segs; i++) {
      var a = a0 + da * i;
      var x = cx + r * Math.cos(a);
      var y = cy + r * Math.sin(a);
      var tx = -r * Math.sin(a);
      var ty =  r * Math.cos(a);
      var pp = p.pathPoints.add();
      pp.anchor         = [x, y];
      pp.leftDirection  = [x - k * tx, y - k * ty];
      pp.rightDirection = [x + k * tx, y + k * ty];
      pp.pointType = PointType.SMOOTH;   // 핸들이 실제로 접선상 collinear 라 안전
    }
    p.closed = false;
    return p;
  }


  // ═══════════════════════════════════════════════════════
  //  SIL 피사체 레퍼런스 (ring.jsx 동일)
  //  _clean.psd 는 trim 안 됨(Phase A) → 피사체 실제 bbox 는 _sil 에서.
  // ═══════════════════════════════════════════════════════
  function _silSubjectInfo(silFile) {
    var tmp = app.documents.add(DocumentColorSpace.RGB, 1000, 1000);
    try {
      var placed = tmp.layers[0].placedItems.add();
      placed.file = silFile;
      placed.left = 0;
      placed.top = placed.height;
      var cw = placed.width, ch = placed.height;
      tmp.artboards[0].artboardRect = [0, placed.height, placed.width, 0];

      var trace = placed.trace();
      var o = trace.tracing.tracingOptions;
      try { o.loadFromPreset("Silhouettes"); } catch (e1) {}
      o.tracingMode = TracingModeType.TRACINGMODEBLACKANDWHITE;
      o.threshold = 230;
      o.ignoreWhite = true;
      o.fills = true;
      o.strokes = false;
      trace.tracing.expandTracing();

      app.executeMenuCommand("deselectall");
      app.executeMenuCommand("selectall");
      var seln = tmp.selection;
      if (!seln || seln.length === 0) return null;

      var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (var i = 0; i < seln.length; i++) {
        var b = seln[i].geometricBounds;   // [L, T, R, B]  (T > B, y-up)
        if (b[0] < minX) minX = b[0];
        if (b[2] > maxX) maxX = b[2];
        if (b[3] < minY) minY = b[3];
        if (b[1] > maxY) maxY = b[1];
      }
      var info = {
        wFrac:       (maxX - minX) / cw,
        hFrac:       (maxY - minY) / ch,
        centerXFrac: ((minX + maxX) / 2) / cw,
        centerYFrac: (ch - (minY + maxY) / 2) / ch,  // 캔버스 top 기준 피사체 세로중심
        aspect:      ch / cw,
        headWFrac:   0,
        headCxFrac:  0.5,
        outline:     null
      };
      // 머리 띠 (사진 카드 윗몸·전신) — 피사체 위에서 band0~band1 높이 줄의 윤곽 폭·가운데 (보드 loadSil 이 픽셀 줄로 같은 띠를 잰다)
      var sh = maxY - minY;
      var band = _bandExtent(seln, maxY - CARD_BAND.band0 * sh, maxY - CARD_BAND.band1 * sh);
      if (band) {
        info.headWFrac = (band[1] - band[0]) / cw;
        info.headCxFrac = ((band[0] + band[1]) / 2) / cw;
      }
      // 윤곽 (사진 카드 D 칼선) — 조각을 합친 뒤 가장 큰 바깥 패스. 실패해도 다른 디자인은 그대로 만든다
      try { info.outline = _silOutline(tmp, cw, ch); } catch (eOut) { info.outline = null; }
      return info;
    } finally {
      try { tmp.close(SaveOptions.DONOTSAVECHANGES); } catch (e2) {}
    }
  }


  // 윤곽들의 y 띠(yLo ≤ y ≤ yHi, y 위로) 안 x 범위 [min, max] — 세그먼트마다 베지어 9점을 찍어 잰다. 없으면 null (birthday.jsx 와 같음)
  function _bandExtent(items, yHi, yLo) {
    var mn = 1e9, mx = -1e9;
    function seg(a, c1, c2, b) {
      for (var k = 0; k <= 8; k++) {
        var t = k / 8, u = 1 - t;
        var x = u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0];
        var y = u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1];
        if (y <= yHi && y >= yLo) {
          if (x < mn) mn = x;
          if (x > mx) mx = x;
        }
      }
    }
    function walk(it) {
      if (it.typename === "PathItem") {
        var pts = it.pathPoints, n = pts.length;
        for (var i = 0; i < n; i++) {
          if (i === n - 1 && !it.closed) break;
          var p = pts[i], q = pts[(i + 1) % n];
          seg(p.anchor, p.rightDirection, q.leftDirection, q.anchor);
        }
      } else if (it.typename === "CompoundPathItem") {
        for (var j = 0; j < it.pathItems.length; j++) walk(it.pathItems[j]);
      } else if (it.typename === "GroupItem") {
        for (var g = 0; g < it.pageItems.length; g++) walk(it.pageItems[g]);
      }
    }
    for (var s = 0; s < items.length; s++) walk(items[s]);
    if (mx <= mn) return null;
    return [mn, mx];
  }

  // 트레이스 조각을 합치고 (range.jsx _traceAndUnite 와 같은 순서) 가장 큰 바깥 패스의 점 —
  // [앵커 u, v, 왼쪽 핸들 u, v, 오른쪽 핸들 u, v] (캔버스 분율, v = 위에서 아래로)
  function _silOutline(doc, cw, ch) {
    app.executeMenuCommand("deselectall");
    app.executeMenuCommand("selectall");
    app.executeMenuCommand("ungroup");
    app.executeMenuCommand("selectall");
    app.executeMenuCommand("Live Pathfinder Add");
    app.executeMenuCommand("expandStyle");
    var sel = doc.selection, stack = [], paths = [];
    if (!sel || sel.length === 0) return null;
    for (var i = 0; i < sel.length; i++) stack.push(sel[i]);
    while (stack.length) {
      var it = stack.pop();
      if (it.typename === "PathItem") paths.push(it);
      else if (it.typename === "CompoundPathItem") { for (var j = 0; j < it.pathItems.length; j++) paths.push(it.pathItems[j]); }
      else if (it.typename === "GroupItem") { for (var k = 0; k < it.pageItems.length; k++) stack.push(it.pageItems[k]); }
    }
    var best = null, ba = -1;
    for (var m = 0; m < paths.length; m++) { var a = Math.abs(paths[m].area); if (a > ba) { ba = a; best = paths[m]; } }
    if (!best) return null;
    var out = [], pts = best.pathPoints;
    for (var n = 0; n < pts.length; n++) {
      var A = pts[n].anchor, L = pts[n].leftDirection, R = pts[n].rightDirection;
      out.push([A[0] / cw, (ch - A[1]) / ch, L[0] / cw, (ch - L[1]) / ch, R[0] / cw, (ch - R[1]) / ch]);
    }
    app.executeMenuCommand("deselectall");
    return out;
  }


  // ═══════════════════════════════════════════════════════
  //  EMBED 재탐색 (ring.jsx / mixed 동일)
  // ═══════════════════════════════════════════════════════
  function _findEmbeddedNear(layer, L, T, W, H) {
    for (var i = 0; i < layer.groupItems.length; i++) {
      var g = layer.groupItems[i];
      // 이미 만든 클립 그룹(이름 없음)은 건너뛴다. PSD 가져오기 옵션에 따라 embed 결과도 잘린 그룹
      // [캔버스 클립 + 래스터, 이름 = PSD 파일 이름]으로 나온다 (2026-11-12 실측, Illustrator 30.8.2) — 그건 받는다.
      if (g.clipped && !/\.psd$/i.test(g.name)) continue;
      if (_boundsMatch(g.geometricBounds, L, T, W, H)) { _stripPSDPaths(g); return g; }
    }
    for (var k = 0; k < layer.rasterItems.length; k++) {
      if (_boundsMatch(layer.rasterItems[k].geometricBounds, L, T, W, H)) return layer.rasterItems[k];
    }
    return null;
  }

  function _boundsMatch(b, L, T, W, H) {
    var w = b[2] - b[0], h = b[1] - b[3];
    return Math.abs(b[0] - L) < 1 && Math.abs(b[1] - T) < 1 &&
           Math.abs(w - W) < 1 && Math.abs(h - H) < 1;
  }

  function _stripPSDPaths(group) {
    if (group.pathItems) {
      for (var i = group.pathItems.length - 1; i >= 0; i--) {
        try { if (!group.pathItems[i].clipping) group.pathItems[i].remove(); } catch (e) {}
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


  // ═══════════════════════════════════════════════════════
  //  CUTCONTOUR (Everstory_mixed.jsx 규약 — M=100 SPOT, 0.25pt)
  // ═══════════════════════════════════════════════════════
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
    item.filled = false;
    item.stroked = true;
    item.strokeColor = cutSpot;
    item.strokeWidth = 0.25;
  }


  // ═══════════════════════════════════════════════════════
  //  TEXT HELPERS (ring.jsx 동일)
  // ═══════════════════════════════════════════════════════
  function _resolveHangulFont() {
    var candidates = ["TTOmniGothicL", "AppleSDGothicNeo-Bold", "AppleSDGothicNeo-SemiBold", "AppleGothic"];
    for (var i = 0; i < candidates.length; i++) {
      try { return app.textFonts.getByName(candidates[i]); } catch (e) {}
    }
    return null;
  }

  function _applyHangulFontOverride(textFrame, hangulFont) {
    if (!hangulFont) return;
    var s = textFrame.contents;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if ((c >= 0xAC00 && c <= 0xD7AF) || (c >= 0x1100 && c <= 0x11FF) || (c >= 0x3130 && c <= 0x318F)) {
        try { textFrame.textRange.characters[i].textFont = hangulFont; } catch (e) {}
      }
    }
  }

  // macOS 파일명/입력이 NFD 로 들어오면 조합해서 NFC 로 (shapes.jsx 동일)
  function _composeHangulNFC(s) {
    if (!s) return s;
    var out = "", i = 0;
    while (i < s.length) {
      var L = s.charCodeAt(i);
      if (L >= 0x1100 && L <= 0x1112 && i + 1 < s.length) {
        var V = s.charCodeAt(i + 1);
        if (V >= 0x1161 && V <= 0x1175) {
          var T = 0, step = 2;
          if (i + 2 < s.length) {
            var Tc = s.charCodeAt(i + 2);
            if (Tc >= 0x11A8 && Tc <= 0x11C2) { T = Tc - 0x11A7; step = 3; }
          }
          out += String.fromCharCode(0xAC00 + (L - 0x1100) * 21 * 28 + (V - 0x1161) * 28 + T);
          i += step; continue;
        }
      }
      out += s.charAt(i); i++;
    }
    return out;
  }


  // ═══════════════════════════════════════════════════════
  //  FILE / SAVE HELPERS (ring.jsx 동일)
  // ═══════════════════════════════════════════════════════
  // 주문 보드가 넘겨준 폴더 (consume-once — 다음 수동 실행 오염 방지)
  function _launchFolder() {
    var payload = null;
    try { payload = $.global.__EVERSTORY_LAUNCH__; } catch (e) { return null; }
    try { $.global.__EVERSTORY_LAUNCH__ = undefined; } catch (e2) {}
    if (!payload) return null;
    var f = new Folder(String(payload));
    if (f.exists) return f;
    return null;
  }

  function _collectPairs(folder) {
    var cleans = folder.getFiles(function (f) {
      return f instanceof File && /_clean\.psd$/i.test(f.name);
    });
    var out = [];
    for (var i = 0; i < cleans.length; i++) {
      var silPath = cleans[i].fsName.replace(/_clean\.psd$/i, "_sil.png");
      var sil = new File(silPath);
      out.push({
        // File.name 은 URI 인코딩된 NFD — 둘 다 풀어야 대화창·보드 이름과 맞는다
        base: _decodeName(cleans[i].name.replace(/_clean\.psd$/i, "")),
        clean: cleans[i],
        sil: (sil.exists ? sil : null)
      });
    }
    return out;
  }

  function _resolveOutputFolder(inputFolder) {
    var out;
    if (inputFolder.name.toLowerCase() === "02_cutout" && inputFolder.parent) {
      out = new Folder(inputFolder.parent.fsName + "/03_output");
    } else {
      out = new Folder(inputFolder.fsName + "/03_output");
    }
    if (!out.exists) out.create();
    return out;
  }

  function _deriveDefaultCustomerName(folder) {
    var f = folder;
    if (f.name.toLowerCase() === "02_cutout" && f.parent) f = f.parent;
    return _decodeName(f.name);
  }

  function _decodeName(s) {
    try { return _composeHangulNFC(decodeURI(s)); } catch (e) { return _composeHangulNFC(s); }
  }

  function _timestamp() {
    var d = new Date();
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return "" + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) +
           "_" + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
  }

  function _todayStr() {
    var d = new Date();
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }

  function _sizeTag(mm) {
    var inch = mm / 25.4;
    return inch.toFixed(2).replace(/\.?0+$/, "") + "in";
  }

  // 저장 직전에 템플릿 디자인 레이어(info — 헤더·푸터·body)를 잠근다 (2026-12-03 사용자 "info layer 가 unlock 되어 있는데 lock 해서 받자").
  // 시트를 다듬다가 헤더·푸터를 건드리지 않게. 스크립트가 info 안을 고치는 일(헤더 글자 주입)은 저장 전에 다 끝난다.
  function _lockInfoLayer(targetDoc) {
    var i;
    for (i = 0; i < targetDoc.layers.length; i++) {
      if (targetDoc.layers[i].name.toLowerCase() === "info") targetDoc.layers[i].locked = true;
    }
  }

  function _saveAi(doc, file) {
    var opts = new IllustratorSaveOptions();
    opts.compatibility = Compatibility.ILLUSTRATOR24;
    opts.pdfCompatible = true;
    opts.embedICCProfile = true;
    _lockInfoLayer(doc);
    doc.saveAs(file, opts);
  }

  function _hexToRGB(hex) {
    var c = new RGBColor();
    c.red   = parseInt(hex.substring(0, 2), 16);
    c.green = parseInt(hex.substring(2, 4), 16);
    c.blue  = parseInt(hex.substring(4, 6), 16);
    return c;
  }

  function _trim(s) {
    return String(s).replace(/^\s+|\s+$/g, "");
  }

  // 사진 종류 (face·upper·full·whole) — 보드가 보낸 값 > 파일명 표시. 모르면 null
  function _shotType(opt, base) {
    if (opt.shotTypes && opt.shotTypes[base]) return opt.shotTypes[base];
    var m = SHOT_NAME_TOKEN_RE.exec(base);
    if (m && SHOT_NAME_TYPES[m[1].toUpperCase()]) return SHOT_NAME_TYPES[m[1].toUpperCase()];
    return null;
  }


  // ═══════════════════════════════════════════════════════
  //  BRAND TEMPLATE (template_cutout_v2.ait) — ring.jsx 그대로
  // ═══════════════════════════════════════════════════════
  function _resolveTemplate() {
    var scriptDir = (new File($.fileName)).parent;
    var candidates = [
      scriptDir.fsName + "/templates/" + TEMPLATE_NAME,
      scriptDir.parent.fsName + "/templates/" + TEMPLATE_NAME
    ];
    for (var i = 0; i < candidates.length; i++) {
      var f = new File(candidates[i]);
      if (f.exists) return f;
    }
    return File.openDialog(TEMPLATE_NAME + " 위치 선택", "*.ait");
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
      if (doc.layers[i].name.toLowerCase() === "info") { infoLayer = doc.layers[i]; break; }
    }
    if (!infoLayer) throw new Error("템플릿에 'info' 레이어가 없습니다");
    var item = _deepFindByName(infoLayer, pathName);
    if (!item) throw new Error("info 레이어 안에 '" + pathName + "' 가 없습니다");
    return item;
  }

  function _deepFindByName(container, name) {
    if (container.pathItems) {
      for (var i = 0; i < container.pathItems.length; i++)
        if (container.pathItems[i].name === name) return container.pathItems[i];
    }
    if (container.compoundPathItems) {
      for (var j = 0; j < container.compoundPathItems.length; j++)
        if (container.compoundPathItems[j].name === name) return container.compoundPathItems[j];
    }
    if (container.textFrames) {
      for (var t = 0; t < container.textFrames.length; t++)
        if (container.textFrames[t].name === name) return container.textFrames[t];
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

  function _drawHeader(opt, designCount, headerText) {
    var design = DESIGNS[opt.designIdx] || DESIGNS[0];
    var line1 = _composeHangulNFC(opt.customerName || "—") +
                " • Christmas " + design.key.toLowerCase() + " • " + _sizeTag(opt.sizeMm) + " / " + opt.sizeMm + "mm";
    var line2 = designCount + " design(s)";
    var line3 = "date: " + (opt.orderDate || _todayStr());
    headerText.contents = line1 + "\r" + line2 + "\r" + line3;
    _applyHangulFontOverride(headerText, _resolveHangulFont());
  }


  // ═══════════════════════════════════════════════════════
  //  DIALOG
  // ═══════════════════════════════════════════════════════
  function _report(msg) {
    if (QUIET) {
      try { $.global.__EVERSTORY_XMAS_RESULT__ = msg; } catch (e) {}
      return;
    }
    if (GUARDED) { PENDING = msg; return; }   // 경고 창을 다시 켠 뒤 finally 에서 띄운다
    alert(msg);
  }

  // 주문 보드 구성 화면 — $.global.__EVERSTORY_XMAS_OPTS__ (consume-once) 로 대화창을 건너뛴다
  // (composed_preview.build_script_launch). 화면에 없는 값은 대화창 기본값 그대로.
  function _consumePreset(pairs) {
    var raw = PRESET_RAW;   // 메인 흐름 맨 앞에서 꺼내 둔 값 (전역은 이미 지웠다)
    PRESET_RAW = null;
    if (!raw) return null;
    QUIET = (raw.quiet === true);

    var chosen = [], missing = [];
    var names = raw.photoNames || [];
    for (var n = 0; n < names.length; n++) {
      var hit = null;
      for (var q = 0; q < pairs.length; q++) {
        if (pairs[q].base === names[n]) { hit = pairs[q]; break; }
      }
      if (hit) chosen.push(hit); else missing.push(names[n]);
    }
    // 보드에서 고른 사진이 폴더에 없으면 멈추고 알린다 (2026-12-05 — range.jsx 와 같게). 예전엔 말없이 빼고,
    // 하나도 안 맞으면 첫 사진 한 장으로 만들었다 (이름 정규화가 다른 사진 — 예: é 가 풀어진 파일명).
    if (missing.length > 0) {
      _report("만들지 않았습니다 — 보드에서 고른 사진이 폴더에 없습니다: " + missing.join(", ") +
        "\n보드에서 구성 화면을 새로 고친 뒤 다시 만드세요.");
      return { cancelled: true };
    }
    if (chosen.length === 0) chosen.push(pairs[0]);

    var designIdx = DESIGN_DEFAULT;
    for (var d = 0; d < DESIGNS.length; d++) if (DESIGNS[d].key === raw.design) designIdx = d;
    var sizeMm = SIZE_MM[DESIGNS[designIdx].size];
    if (raw.sizeMm) sizeMm = raw.sizeMm;
    var colorMode = COLOR_MODE_DEFAULT;
    if (raw.colorMode >= 0 && raw.colorMode < COLOR_MODE_OPTIONS.length) colorMode = raw.colorMode;
    var border = BORDER_DEFAULT;
    if (raw.border >= 0 && raw.border < BORDER_OPTIONS.length) border = raw.border;
    var photoEdge = PHOTO_EDGE_DEFAULT;
    for (var pe = 0; pe < PHOTO_EDGES.length; pe++) if (PHOTO_EDGES[pe].key === raw.photoEdge) photoEdge = pe;
    var photoEdgeMm = PHOTO_EDGE_MM[PHOTO_EDGE_MM_DEFAULT];
    for (var pm = 0; pm < PHOTO_EDGE_MM.length; pm++) if (PHOTO_EDGE_MM[pm] === raw.photoEdgeMm) photoEdgeMm = raw.photoEdgeMm;
    var photoEdgeSmooth = PHOTO_EDGE_SMOOTH_DEFAULT;
    for (var ps = 0; ps < PHOTO_EDGE_SMOOTH.length; ps++) if (PHOTO_EDGE_SMOOTH[ps].key === raw.photoEdgeSmooth) photoEdgeSmooth = ps;

    var sceneSnow = SCENE_SNOWS[SCENE_SNOW_DEFAULT].key;   // 장면 눈 바닥 — 모르는 값이면 기본
    var holidayColor = HOLIDAY_COLORS[HOLIDAY_COLOR_DEFAULT].key;   // 홀리데이 바탕색 — 모르는 값이면 기본 (11-24)
    for (var hc = 0; hc < HOLIDAY_COLORS.length; hc++) if (HOLIDAY_COLORS[hc].key === raw.holidayColor) holidayColor = raw.holidayColor;
    for (var sn = 0; sn < SCENE_SNOWS.length; sn++) if (SCENE_SNOWS[sn].key === raw.sceneSnow) sceneSnow = raw.sceneSnow;

    return {
      designIdx:    designIdx,
      name:         _trim(String(raw.name || "")),
      line:         _trim(String(raw.line || "")),    // 오벌 아래 문구 (하트는 안 씀)
      sizeMm:       sizeMm,
      colorMode:    colorMode,
      border:       border,
      photoEdge:    photoEdge,
      photoEdgeMm:  photoEdgeMm,
      photoEdgeSmooth: photoEdgeSmooth,
      embed:        (raw.embed !== false),
      customerName: (raw.customerName != null ? String(raw.customerName) : _deriveDefaultCustomerName(folder)),
      orderDate:    (raw.orderDate ? String(raw.orderDate) : _todayStr()),
      shotTypes:    (raw.shotTypes || null),
      sceneSide:    (raw.sceneSide === "L" ? "L" : "R"),   // 장면 — 시트 전체 (사진별 값이 없을 때)
      sceneSides:   (raw.sceneSides || null),               // 장면 — 사진별 {사진: "L"|"R"} (보드 사진 칸)
      sceneSnow:    sceneSnow,                              // 장면 — 눈 바닥 (SCENE_SNOWS key, 시트 전체)
      holidayColor: holidayColor,                           // 홀리데이 — 바탕색 (HOLIDAY_COLORS key, 시트 전체)
      selectedPairs: chosen
    };
  }

  function _showDialog(pairs, folder) {
    var preset = _consumePreset(pairs);
    if (preset) return preset.cancelled ? null : preset;   // cancelled = 보드 값이 폴더와 안 맞아 멈춤 (이미 알림)
    var dlg = new Window("dialog", SCRIPT_TITLE);
    dlg.orientation = "column";
    dlg.alignChildren = "fill";
    dlg.margins = 16;
    dlg.spacing = 10;

    // ── 디자인 ──
    var pD = dlg.add("panel", undefined, "디자인");
    pD.orientation = "column"; pD.alignChildren = "fill";
    pD.margins = [12, 16, 12, 12]; pD.spacing = 6;

    var designLabels = [];
    for (var di = 0; di < DESIGNS.length; di++) designLabels.push(DESIGNS[di].label);
    var gDesign = pD.add("group");
    gDesign.add("statictext", undefined, "디자인       ");
    var designDd = gDesign.add("dropdownlist", undefined, designLabels);
    designDd.selection = DESIGN_DEFAULT; designDd.preferredSize = [300, 24];

    var gName = pD.add("group");
    gName.add("statictext", undefined, "이름            ");
    var fName = gName.add("edittext", undefined, "");
    fName.preferredSize = [200, 22];
    gName.add("statictext", undefined, "하트 = 대문자 · MERRY = 첫 글자만 대문자");

    // 오벌 아래 문구 — 직접 쓰거나 틀을 고르면 이름을 넣어 채운다
    var gLine = pD.add("group");
    gLine.add("statictext", undefined, "아래 문구  ");
    var fLine = gLine.add("edittext", undefined, "");
    fLine.preferredSize = [200, 22];
    var presetLabels = ["틀 고르기…"];
    for (var pi = 0; pi < OVAL_LINE_PRESETS.length; pi++) presetLabels.push(OVAL_LINE_PRESETS[pi].replace(/\{name\}/g, "○○"));
    var presetDd = gLine.add("dropdownlist", undefined, presetLabels);
    presetDd.selection = 0; presetDd.preferredSize = [190, 24];
    presetDd.onChange = function () {
      if (!presetDd.selection || presetDd.selection.index === 0) return;
      fLine.text = OVAL_LINE_PRESETS[presetDd.selection.index - 1].replace(/\{name\}/g, _trim(fName.text));
      presetDd.selection = 0;
    };

    var gSize = pD.add("group");
    gSize.add("statictext", undefined, "사이즈       ");
    var sizeDd = gSize.add("dropdownlist", undefined, SIZE_OPTIONS);
    sizeDd.selection = SIZE_DEFAULT; sizeDd.preferredSize = [200, 24];

    var gSide = pD.add("group");                         // 장면 11 — 시트 전체 좌우 (보드에서는 사진마다 고른다)
    gSide.add("statictext", undefined, "사진 자리    ");
    var sideDd = gSide.add("dropdownlist", undefined, SCENE_SIDE_OPTIONS);
    sideDd.selection = 0; sideDd.preferredSize = [260, 24];
    var gSnow = pD.add("group");                         // 장면 11 — 눈 바닥 (11-13)
    gSnow.add("statictext", undefined, "눈 바닥       ");
    var snowLabels = [];
    for (var snl = 0; snl < SCENE_SNOWS.length; snl++) snowLabels.push(SCENE_SNOWS[snl].label);
    var snowDd = gSnow.add("dropdownlist", undefined, snowLabels);
    snowDd.selection = SCENE_SNOW_DEFAULT; snowDd.preferredSize = [300, 24];

    var gHColor = pD.add("group");                       // 홀리데이 카드 13 — 바탕색 (11-24)
    gHColor.add("statictext", undefined, "바탕색       ");
    var hColorLabels = [];
    for (var hcl = 0; hcl < HOLIDAY_COLORS.length; hcl++) hColorLabels.push(HOLIDAY_COLORS[hcl].label);
    var hColorDd = gHColor.add("dropdownlist", undefined, hColorLabels);
    hColorDd.selection = HOLIDAY_COLOR_DEFAULT; hColorDd.preferredSize = [260, 24];

    var gColor = pD.add("group");
    gColor.add("statictext", undefined, "색              ");
    var colorDd = gColor.add("dropdownlist", undefined, COLOR_MODE_OPTIONS);
    colorDd.selection = COLOR_MODE_DEFAULT; colorDd.preferredSize = [260, 24];

    var gBorder = pD.add("group");
    gBorder.add("statictext", undefined, "테두리       ");
    var borderDd = gBorder.add("dropdownlist", undefined, BORDER_OPTIONS);
    borderDd.selection = BORDER_DEFAULT; borderDd.preferredSize = [300, 24];

    var gEdge = pD.add("group");
    gEdge.add("statictext", undefined, "사진 테두리 ");
    var edgeLabels = [];
    for (var el = 0; el < PHOTO_EDGES.length; el++) edgeLabels.push(PHOTO_EDGES[el].label);
    var edgeDd = gEdge.add("dropdownlist", undefined, edgeLabels);
    edgeDd.selection = PHOTO_EDGE_DEFAULT; edgeDd.preferredSize = [170, 24];
    var edgeMmLabels = [];
    for (var em = 0; em < PHOTO_EDGE_MM.length; em++) edgeMmLabels.push(PHOTO_EDGE_MM[em] + "mm");
    var edgeMmDd = gEdge.add("dropdownlist", undefined, edgeMmLabels);
    edgeMmDd.selection = PHOTO_EDGE_MM_DEFAULT; edgeMmDd.preferredSize = [80, 24];
    var smLabels = [];
    for (var sl = 0; sl < PHOTO_EDGE_SMOOTH.length; sl++) smLabels.push(PHOTO_EDGE_SMOOTH[sl].label);
    var edgeSmDd = gEdge.add("dropdownlist", undefined, smLabels);
    edgeSmDd.selection = PHOTO_EDGE_SMOOTH_DEFAULT; edgeSmDd.preferredSize = [110, 24];

    var gFont = pD.add("group");
    gFont.add("statictext", undefined, "서체            ");
    var fontStat = gFont.add("statictext", undefined, "");
    fontStat.preferredSize = [380, 20];
    // 디자인을 바꾸면 사이즈·서체 안내·쓰는 칸이 따라 바뀐다 (오벌 = 흰 테두리 · 레드 한 색 고정)
    function syncDesign() {
      var dsg = DESIGNS[designDd.selection.index] || DESIGNS[0];
      var isOval = (dsg.key === "OVAL");
      var isMerry = (dsg.key === "MERRY");
      var isCard = !!_cardSpec(dsg.key);
      var isTypo = !!_typoSpec(dsg.key);
      var isSanta = (dsg.key === "SANTA");
      var isScene = (dsg.key === "SCENE");
      var isWreath = (dsg.key === "WREATH");
      var isHoliday = (dsg.key === "HOLIDAY");
      var heartOnly = !isOval && !isMerry && !isCard && !isTypo && !isSanta && !isScene && !isWreath && !isHoliday;
      sizeDd.selection = dsg.size;
      colorDd.enabled = heartOnly;                       // 하트만 색·테두리를 고른다
      borderDd.enabled = heartOnly;
      edgeDd.enabled = heartOnly;
      edgeMmDd.enabled = heartOnly;
      edgeSmDd.enabled = heartOnly;
      fName.enabled = !dsg.noName;                       // 큰 글자 7~9 는 이름이 없다
      sideDd.enabled = isScene;                          // 사진 자리 = 장면만
      snowDd.enabled = isScene;                          // 눈 바닥 = 장면만
      hColorDd.enabled = isHoliday;                      // 바탕색 = 홀리데이 카드만
      fLine.enabled = isOval;
      presetDd.enabled = isOval;
      if (isOval && !_trim(fLine.text) && _trim(fName.text))
        fLine.text = OVAL_LINE_PRESETS[OVAL_LINE_PRESET_DEFAULT].replace(/\{name\}/g, _trim(fName.text));
      var txt;
      if (isHoliday) {
        var hDlg = _resolveFontList(HOLIDAY_NAME_FONTS);
        txt = "그림 = 사용자 SVG 카드 (" + HOLIDAY_ART + ")" + (HOLIDAY.santaInPhoto ? " · 사진 = 포토샵에서 합친 산타" : "") +
              " · 이름 " + hDlg.spec.name + " (비우면 With love 줄도 빠짐)";
        if (hDlg.fallback) txt = txt + "  ⚠ " + HOLIDAY_NAME_FONTS[0].name + " 없음";
        if (!_templateFile(HOLIDAY_ART)) txt = txt + "  ⚠ templates/" + HOLIDAY_ART + " 없음";
      } else if (isWreath) {
        txt = "그림 = 사용자 SVG 리스 (" + WREATH_ART + ") · 리스 안 원에 누끼 · MERRY 빨강 · CHRISTMAS 초록";
        if (!_templateFile(WREATH_ART)) txt = txt + "  ⚠ templates/" + WREATH_ART + " 없음";
      } else if (isScene) {
        txt = "그림 = 사용자 SVG 장면 (" + SCENE_ART + ") · 윗몸 누끼를 오른쪽에 크게";
        if (!_templateFile(SCENE_ART)) txt = txt + "  ⚠ templates/" + SCENE_ART + " 없음";
      } else if (isSanta) {
        txt = "그림 = 사용자 SVG 산타 몸·모자 (" + SANTA_ART + ") · 사이즈 = 칼선 높이";
        if (!_templateFile(SANTA_ART)) txt = txt + "  ⚠ templates/" + SANTA_ART + " 없음";
      } else if (isTypo) {
        txt = "글자 = 사용자 SVG 그림 (" + TYPO_ART + ")";
        if (!_templateFile(TYPO_ART)) txt = txt + "  ⚠ templates/" + TYPO_ART + " 없음";
      } else if (isCard) {
        var cnDlg = _resolveFontList(MERRY_NAME_FONTS), csDlg = _resolveFontList(CARD_SCRIPT_FONTS), ccDlg = _resolveFontList(CARD_CAPS_FONTS);
        txt = cnDlg.spec.name + " (이름) + " + csDlg.spec.name + " · " + ccDlg.spec.name;
        if (cnDlg.fallback || csDlg.fallback || ccDlg.fallback) txt = txt + "  ⚠ 없는 서체 있음 (Adobe Fonts 확인)";
      } else if (isOval) {
        var sDlg = _resolveFontList(OVAL_SCRIPT_FONTS), oDlg = _resolveFontList(OVAL_FONTS);
        txt = sDlg.spec.name + " + " + oDlg.spec.name;
        if (sDlg.fallback || oDlg.fallback) txt = txt + "  ⚠ 없는 서체 있음 (Adobe Fonts 확인)";
      } else if (isMerry) {
        var mDlg = _resolveFontList(MERRY_NAME_FONTS);
        txt = mDlg.spec.name + " (리본 이름) + 레터링·모자 그림";
        if (mDlg.fallback) txt = txt + "  ⚠ " + MERRY_NAME_FONTS[0].name + " 없음";
        if (!_templateFile(MERRY_ART)) txt = txt + "  ⚠ templates/" + MERRY_ART + " 없음";
      } else {
        var nfDlg = _resolveNameFont();
        txt = nfDlg.spec.name;
        if (nfDlg.fallback) txt = txt + "  ⚠ " + NAME_FONTS[0].name + " 없음 (Adobe Fonts 확인)";
      }
      fontStat.text = txt;
    }
    designDd.onChange = syncDesign;
    syncDesign();

    // ── 제작 ──
    var pM = dlg.add("panel", undefined, "제작");
    pM.orientation = "column"; pM.alignChildren = "fill";
    pM.margins = [12, 16, 12, 12]; pM.spacing = 6;

    var gCust = pM.add("group");
    gCust.add("statictext", undefined, "고객 이름  ");
    var fCust = gCust.add("edittext", undefined, _deriveDefaultCustomerName(folder));
    fCust.preferredSize = [180, 22];
    gCust.add("statictext", undefined, "날짜");
    var fDate = gCust.add("edittext", undefined, _todayStr());
    fDate.preferredSize = [100, 22];

    var embedChk = pM.add("checkbox", undefined, "사진 embed (해제 시 linked — 합성만 빠르게 확인)");
    embedChk.value = true;

    // ── 페어 ──
    var pP = dlg.add("panel", undefined, "사용할 사진 (multi-select — 칸마다 돌아가며)");
    pP.orientation = "column"; pP.alignChildren = "fill";
    pP.margins = [12, 16, 12, 12]; pP.spacing = 6;
    var items = [];
    for (var i = 0; i < pairs.length; i++) {
      items.push(pairs[i].base + (pairs[i].sil ? "" : "  (sil 없음)"));
    }
    var lb = pP.add("listbox", undefined, items, { multiselect: true });
    lb.preferredSize = [340, 130];
    lb.selection = 0;

    var hint = dlg.add("statictext", undefined,
      "하트·MERRY·오벌·산타·홀리데이 카드는 머리만(또는 목까지) 오린 얼굴 누끼용이에요. 사진 카드(A·C·D)·큰 글자는 윗몸·전신(_MED·_BIG)이면 머리 크기를 맞추고 아래는 창·글자가 가려요.");
    try {
      hint.graphics.foregroundColor =
        hint.graphics.newPen(hint.graphics.PenType.SOLID_COLOR, [0.45, 0.45, 0.45], 1);
    } catch (eh) {}

    var btns = dlg.add("group"); btns.alignment = "right"; btns.spacing = 10;
    btns.add("button", undefined, "취소", { name: "cancel" });
    var ok = btns.add("button", undefined, "생성", { name: "ok" });
    ok.active = true;

    ok.onClick = function () {
      if (!lb.selection || (lb.selection.length === 0)) {
        alert("사진을 최소 1장 선택하세요.");
        return;
      }
      var okOval = (DESIGNS[designDd.selection.index].key === "OVAL");
      if (!okOval && !DESIGNS[designDd.selection.index].noName && !DESIGNS[designDd.selection.index].optName && !_trim(fName.text)) {
        alert("스티커에 들어갈 이름을 적어 주세요.");
        return;
      }
      if (okOval && !_trim(fLine.text)) {
        alert("오벌 아래 문구를 적어 주세요 (틀을 고르면 이름을 넣어 채워요).");
        return;
      }
      dlg.close(1);
    };

    if (dlg.show() !== 1) return null;

    var selectedPairs = [];
    var s = lb.selection;
    if (s) {
      if (s.length == null) s = [s];
      for (var j = 0; j < s.length; j++) selectedPairs.push(pairs[s[j].index]);
    }
    if (selectedPairs.length === 0) return null;

    return {
      designIdx:    designDd.selection.index,
      name:         _trim(fName.text),
      line:         _trim(fLine.text),
      sizeMm:       SIZE_MM[sizeDd.selection.index],
      colorMode:    colorDd.selection.index,
      border:       borderDd.selection.index,
      photoEdge:    edgeDd.selection.index,
      photoEdgeMm:  PHOTO_EDGE_MM[edgeMmDd.selection.index],
      photoEdgeSmooth: edgeSmDd.selection.index,
      embed:        embedChk.value,
      customerName: _trim(fCust.text),
      orderDate:    _trim(fDate.text),
      shotTypes:    null,
      sceneSide:    (sideDd.selection.index === 1 ? "L" : "R"),
      sceneSides:   null,
      sceneSnow:    SCENE_SNOWS[snowDd.selection.index].key,
      holidayColor: HOLIDAY_COLORS[hColorDd.selection.index].key,
      selectedPairs: selectedPairs
    };
  }

})();
