// ═══════════════════════════════════════════════════════════════
//  Everstory 크리스마스 11 장면 — templates/xmas_scene_art_v1.ai 만들기 (2026-11-12)
//
//  입력: assets/xmas_scene/merry_christmas_scene.svg — 사용자가 준 "Merry Christmas Flat Vector Scene.svg"
//        (viewBox 1254 정사각, 크림 바탕 · 왼쪽 위 MERRY 빨강 / CHRISTMAS 초록 · 왼쪽 아래 트리·선물·눈사람, 오른쪽 절반 빔).
//        사용자: "이 상반신을 우측에 넣을 예정인데, 굉장히 크게" → 오른쪽에 윗몸 누끼 (11-12 시안 머리 폭 38% · 머리 위 20% 확정)
//
//  조각 나누기 (SVG 실측 — 이미지 트레이스 결과):
//   · 맨 위 단계 = 바탕 패스 1 (그림 자리마다 구멍 뚫린 컴파운드 — 버린다, 바탕은 시트가 새 사각으로 칠한다)
//     + 크림 부스러기 10개 (1~34 단위, 버린다) + 그룹 2개.
//   · 그룹 중 폭 300 넘는 것 둘 — 세로 가운데가 위 절반 = 글자(TEXT), 아래 절반 = 그림(FRONT, 사람 앞).
//
//  결과:
//   · templates/xmas_scene_art_v1.ai — 그룹 XC_TEXT · XC_FRONT (사진 오른쪽 판 = SVG 그대로, 글자만 1.045배 — 11-13 TEXT_K) + XC_TEXT_R · XC_FRONT_R
//     (사진 왼쪽 판, 2026-11-13 사용자 "오른쪽 왼쪽 바꿔서도 — 사진 방향에 따라" → 같은 날 참고 이미지 "그냥 좌우반전만 주는게 아니라
//     이런식의 배치를 따라볼까"): 단순 거울이 아니라 참고 이미지(같은 1254 캔버스) 배치 — 글자는 오른쪽 판과 같은 크기·같은 묶음 그대로
//     오른쪽 판과 같은 높이에 오른쪽 정렬 (11-13 "왼쪽일 때는 오른쪽과 똑같이" · "같은 높이에"), 트리·선물·눈사람은 뒤집지 않고 0.88배로 줄여 오른쪽 아래 (아래 끝은 원래 높이 그대로).
//     수치 = 아래 SIDE_L 표. _R 은 "장면이 오른쪽(Right)" 의 뜻 — 사진은 왼쪽에 놓인다.
//     각 그룹 맨 아래 = 칠 없는 기준 사각 REF (SVG viewBox 1254). 좌표 = SVG 단위 1:1, REF 왼쪽 위 = (0·1400·2800·4200, 0) — 눈 바닥은 그 아래 두 줄 (_abPos).
//     글자 그룹 안 단어 그룹 이름 = MERRY · CHRISTMAS.
//     + 눈 바닥 XC_SNOW_MW·FW (+ _R, 흰 눈) — 11-13 보드에서 고른다 (아래 SNOW 표).
//   · templates/art_preview/xmas_scene_v1/TEXT.png · FRONT.png · TEXT_R.png · FRONT_R.png · SNOW_*.png — 주문 보드 미리보기
//     (viewBox 전체, 투명 바탕, 1254px).
//
//  사용: File → Scripts → Other Script → 이 파일 (확인 창에서 "예"를 눌러야 templates 에 덮어쓴다).
//        테스트 훅 $.global.__EVERSTORY_XMAS_SCENE_BUILD__ = { out: "<폴더>" } → 그 폴더에만 쓰고 결과 요약을 cfg.report 에.
//  함정: app.open 이 돌려준 문서 핸들이 무효·엉뚱한 문서일 수 있어 이름으로 다시 찾고, 닫을 때도 이름을 확인한다
//        (사용자 문서가 열려 있다). 다른 문서로는 레이어에만 복제된다 (그룹 안으로 바로 넣으면 MRAP) → 레이어로 복제 후 옮긴다.
// ═══════════════════════════════════════════════════════════════

// #target illustrator

(function () {
  var CFG = $.global.__EVERSTORY_XMAS_SCENE_BUILD__ || null;
  $.global.__EVERSTORY_XMAS_SCENE_BUILD__ = undefined;
  var SCRIPT_DIR = (new File($.fileName)).parent;          // scripts/art_library
  var REPO = SCRIPT_DIR.parent.parent;                     // 포토샵누끼
  var SRC = REPO.fsName + "/assets/xmas_scene/merry_christmas_scene.svg";
  var TEMPLATES = REPO.fsName + "/templates";
  var UNIT = 1254, HALF = 627, GAP = 1400, MIN_GROUP_W = 300;
  // 사진 왼쪽 판 배치 — 참고 이미지(11-13 사용자, 1254 캔버스) 실측. 좌표 = REF 왼쪽 위 기준 SVG 단위 (y 아래).
  //   글자: 오른쪽 판과 같은 크기·같은 묶음(TEXT_K)을 오른쪽에 — 묶음 오른쪽 끝 = textRight · 높이 = 오른쪽 판 글자와 같게 (아래 11-13 경과).
  //   그림: frontK 배로 줄이고 오른쪽 아래 = (frontRight, frontBottom) — 참고 그림 왼쪽(눈 둔덕) 730 근처, 아래는 원래 1219.6 그대로.
  //         참고 그림은 세로로 더 길게 그려져 있어 모양까지 같게는 못 맞춘다 — 폭을 맞췄다 (11-13 시안 B).
  // 글자 크기 경과 (11-13, 모두 사용자):
  //   ① 왼쪽 판 = 참고 이미지대로 단어마다 0.75배 (MERRY 763,267 · CHRISTMAS 757,363 — 참고와 1% 안) → "너무 작다 — 10% 더" 0.825배
  //   ② "오른쪽 판도 키워" → 오른쪽 판 SVG 의 1.1배 (가운데 고정)
  //   ③ "오른쪽일 때 5% 만 줄이고, 왼쪽일 때는 오른쪽과 똑같이" → TEXT_K = 1.1 × 0.95 = 1.045, 왼쪽 판도 같은 묶음 그대로.
  //      오른쪽 판 = 가운데 고정 (72.1,138.1~697.8,348.1 → 58,134~712,354). 왼쪽 끝을 고정하면 머리가 CHRISTMAS 끝 S 를 가린다.
  //      왼쪽 판 = 같은 크기면 폭 654 라 오른쪽 가운데(참고 자리)에 두면 머리(폭 42%·가운데 0.28)가 M·C 를 가린다 — 누끼 22장 시안:
  //      세로 가운데 352 = 14장 최대 8.4% · 오른쪽 판과 같은 높이(위 134) = 7장 5.4% · 위 100 = 3장 3.6% · 위 60 = 1장 0.3% → 처음엔 위 60.
  //   ④ "사진이 왼쪽일 때 오른쪽 때처럼 텍스트가 같은 높이에" → 왼쪽 판 글자 위 = 오른쪽 판 글자 위 (133.3, 표에 숫자로 두지 않고 잰다).
  //      머리가 첫 글자를 조금 가리는 사진이 생긴다 (위 시안 7/22장, 최대 5.4% — 모자 챙·거품처럼 머리 옆으로 넓은 것) — 사용자 결정.
  var TEXT_K = 1.045;
  var SIDE_L = { textRight: 1226, frontK: 0.88, frontRight: 1222, frontBottom: 1219.6 };
  // 눈 바닥 (11-13 사용자 "눈사람이 떠 있어 보여 — 눈을 넓게 깔든가 눈 색을 뚜렷하게, 옵션이 있어야" → 시안 4개 → "보드에서 고르게").
  //   SVG 의 눈 바닥은 바탕과 같은 크림색이라 안 보였다 (선물 아래 물결 · 눈사람 아래 둥근 홈 = 눈 자리, 트레이스 바탕 패스에 섞여 버려짐).
  //   둔덕(M) = 원 범프 [가운데 x, 꼭대기 y, r] 마다 원 + 가운데에서 카드 아래까지 사각 — 원래 FRONT 좌표 (y 아래). 범프 꼭대기는
  //     그림 밑 윤곽보다 위 (트리 기둥 1125 · 선물 1184~1219 · 눈사람 1162~1190) → 기둥·선물·눈사람이 눈에 박힌다.
  //   전체(F) = 카드 폭 물결 띠 (x0 부터 step 마다 n 개, 꼭대기 top · 홀수 번째는 alt 만큼 아래) + 둔덕.
  //   색 = 흰색 한 색 (11-13 사용자 "하늘색 같은 거 말고 그냥 하얀색" — 하늘색 눈 · 푸른 그림자 판은 뺐다, 되살리지 말 것).
  //   사진 왼쪽 판(_R) = 둔덕을 FRONT_R 과 같은 변환 (frontK 배 · 그림 오른쪽 아래 → frontRight·frontBottom), 띠는 그대로.
  //   그룹 XC_SNOW_<kind>(_R) — Everstory_xmas.jsx 가 사진과 그림 사이에 깔고 카드 모양으로 자른다. 시안 = PIL 목업과 같은 수치.
  var SNOW = {
    mound: [[-10, 1105, 90], [95, 1110, 70], [200, 1150, 75], [330, 1158, 80], [470, 1140, 85], [600, 1150, 80], [700, 1188, 70]],
    band: { x0: -40, step: 125, n: 12, top: 1172, alt: 16, r: 95 },
    bottom: 1290, white: "FFFFFF",
    kinds: ["MW", "FW"]
  };

  var prevUIL = app.userInteractionLevel;
  app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
  var doc = null, rep = [], opened = [];
  try {
    doc = app.documents.add(DocumentColorSpace.RGB, GAP + UNIT, UNIT);
    var docName = doc.name;
    var L = doc.layers[0]; L.name = "art";

    var srcF = new File(SRC);
    if (!srcF.exists) throw new Error("assets/xmas_scene/merry_christmas_scene.svg 가 없습니다");
    app.open(srcF);
    var svg = _docNamed(srcF.name);
    if (!svg) throw new Error("SVG 를 열었는데 문서를 못 찾았습니다");
    opened.push(srcF.name);
    var ab = svg.artboards[0].artboardRect;                // [L, T, R, B] y 위
    if (Math.abs(ab[2] - ab[0] - UNIT) > 0.5 || Math.abs(ab[1] - ab[3] - UNIT) > 0.5)
      throw new Error("SVG 대지가 " + UNIT + " 정사각이 아닙니다 (" + (ab[2] - ab[0]) + " × " + (ab[1] - ab[3]) + ")");

    // ① 맨 위 단계에서 그룹 둘을 고른다 (전체를 감싼 그룹 하나면 그 안으로)
    var top = [];
    for (var i = 0; i < svg.layers[0].pageItems.length; i++) top.push(svg.layers[0].pageItems[i]);
    while (top.length === 1 && top[0].typename === "GroupItem") {
      var inner = [];
      for (var j = 0; j < top[0].pageItems.length; j++) inner.push(top[0].pageItems[j]);
      top = inner;
    }
    var parts = { TEXT: null, FRONT: null }, dropped = 0;
    for (var t = 0; t < top.length; t++) {
      var it = top[t], b = it.geometricBounds;
      if (it.typename !== "GroupItem" || (b[2] - b[0]) < MIN_GROUP_W) { dropped++; continue; }
      var cy = ((ab[1] - b[1]) + (ab[1] - b[3])) / 2;
      var key = (cy < HALF) ? "TEXT" : "FRONT";
      if (parts[key]) throw new Error(key + " 자리에 그룹이 둘 이상입니다 — SVG 구조가 바뀌었어요");
      parts[key] = it;
    }
    if (!parts.TEXT || !parts.FRONT) throw new Error("글자·그림 그룹을 못 찾았습니다 (TEXT " + !!parts.TEXT + " · FRONT " + !!parts.FRONT + ")");

    // ② 새 문서로 — 그룹 + 기준 사각 REF (SVG 문서에서 만들어 같이 복제 — 두 문서의 원점이 달라도 어긋나지 않게)
    var refSrc = svg.layers[0].pathItems.rectangle(ab[1], ab[0], UNIT, UNIT);
    refSrc.filled = false; refSrc.stroked = false; refSrc.name = "REF";
    var keys = ["TEXT", "FRONT"], made = {};
    for (var k = 0; k < keys.length; k++) {
      var G = L.groupItems.add(); G.name = "XC_" + keys[k];
      var dup = parts[keys[k]].duplicate(L, ElementPlacement.PLACEATEND);
      dup.move(G, ElementPlacement.PLACEATEND);
      var rd = refSrc.duplicate(L, ElementPlacement.PLACEATEND);
      rd.move(G, ElementPlacement.PLACEATEND);
      made[keys[k]] = G;
      rep.push(keys[k] + ": 조각 " + _countLeaves(dup) + " · bbox " + _bboxText(parts[keys[k]], ab));   // SVG 단위 (원본 문서 기준)
    }
    refSrc.remove();
    rep.push("버린 조각 " + dropped + " (구멍 뚫린 바탕 · 크림 부스러기)");
    app.activeDocument = svg;
    svg.close(SaveOptions.DONOTSAVECHANGES);
    opened.pop();
    doc = _docNamed(docName);
    app.activeDocument = doc;

    // REF 왼쪽 위 = (k·GAP, 0)
    for (var m = 0; m < keys.length; m++) {
      var GG = made[keys[m]], ref = GG.pageItems.getByName("REF"), rb = ref.geometricBounds;
      GG.translate(m * GAP - rb[0], 0 - rb[1]);
      var r2 = ref.geometricBounds;
      if (Math.abs(r2[2] - r2[0] - UNIT) > 0.01 || Math.abs(r2[1] - r2[3] - UNIT) > 0.01) throw new Error(keys[m] + " REF 크기가 " + UNIT + " 이 아닙니다");
      _noStroke(GG);
    }
    // 단어 이름 — 글자 그룹 안에서 폭 150 넘는 그룹 둘, 세로 가운데가 위 = MERRY · 아래 = CHRISTMAS
    var words = _words(made.TEXT);

    // ①' 사진 오른쪽 판 글자 TEXT_K 배 (가운데 고정). 왼쪽 판도 같은 크기라 이 뒤에 복제한다 (11-13 ③).
    var tArt = null, ta0 = _artBox(made.TEXT), tkk = TEXT_K * 100;
    for (var ti = 0; ti < made.TEXT.pageItems.length; ti++) if (made.TEXT.pageItems[ti].name !== "REF") tArt = made.TEXT.pageItems[ti];
    tArt.resize(tkk, tkk, true, true, true, true, tkk, Transformation.CENTER);
    var ta1 = _artBox(made.TEXT), wuT = _unionBox(words.list);   // wuT = 오른쪽 판 단어 묶음 (REF 위 = 0) — 왼쪽 판 높이 기준
    rep.push("TEXT: " + TEXT_K + "배 · 가운데 고정 — " + _r(ta1[0]) + "," + _r(-ta1[1]) + " ~ " + _r(ta1[2]) + "," + _r(-ta1[3]) +
             " (원래 " + _r(ta0[0]) + "," + _r(-ta0[1]) + " ~ " + _r(ta0[2]) + "," + _r(-ta0[3]) + ")");

    // ② 사진 왼쪽 판 — 오른쪽 판을 복제해 2·GAP 만큼 옮긴 뒤 (SIDE_L 표) 글자 = 같은 묶음 그대로 오른쪽 · 같은 높이 · 그림 = 줄여 오른쪽 아래
    var TR = made.TEXT.duplicate(L, ElementPlacement.PLACEATEND); TR.name = "XC_TEXT_R";
    var FR = made.FRONT.duplicate(L, ElementPlacement.PLACEATEND); FR.name = "XC_FRONT_R";
    TR.translate(2 * GAP, 0); FR.translate(2 * GAP, 0);
    var trRef = TR.pageItems.getByName("REF").geometricBounds, refL = trRef[0], refT = trRef[1];
    var wordsR = _words(TR), wl = [], trArt = null;
    for (var tj = 0; tj < TR.pageItems.length; tj++) if (TR.pageItems[tj].name !== "REF") trArt = TR.pageItems[tj];
    var wu = _unionBox(wordsR.list);                     // 단어 둘의 잉크 묶음 — 크기는 오른쪽 판과 같다
    trArt.translate((refL + SIDE_L.textRight) - wu[2], (refT + wuT[1]) - wu[1]);   // 위 = 오른쪽 판 글자 위 (11-13 ④)
    for (var w = 0; w < wordsR.list.length; w++) {
      var nb = wordsR.list[w].geometricBounds;
      wl.push(wordsR.list[w].name + " " + _r(nb[0] - refL) + "," + _r(refT - nb[1]) + "~" + _r(nb[2] - refL) + "," + _r(refT - nb[3]));
    }
    for (var sv = wordsR.slivers.length - 1; sv >= 0; sv--) wordsR.slivers[sv].remove();   // 단어 밖 크림 부스러기
    // 그림 — REF 는 두고 그림만 줄여 오른쪽 아래에 (뒤집지 않는다 — 트리 왼쪽 · 눈사람 오른쪽 그대로)
    var frRef = FR.pageItems.getByName("REF").geometricBounds, fArt = null;   // FRONT(1·GAP) + 2·GAP = 3·GAP 자리
    for (var fi = 0; fi < FR.pageItems.length; fi++) if (FR.pageItems[fi].name !== "REF") fArt = FR.pageItems[fi];
    var fk = SIDE_L.frontK * 100;
    fArt.resize(fk, fk, true, true, true, true, fk, Transformation.BOTTOMRIGHT);
    var fab = fArt.geometricBounds;
    fArt.translate((frRef[0] + SIDE_L.frontRight) - fab[2], (frRef[1] - SIDE_L.frontBottom) - fab[3]);
    var fa = _artBox(made.FRONT), fb = _artBox(FR);
    rep.push("TEXT_R: " + TEXT_K + "배 (오른쪽 판과 같은 묶음·같은 높이) · 오른쪽 — " + wl.join(" · ") + " (원래 왼쪽 " + words.left.join(" · ") + ")");
    rep.push("FRONT_R: " + SIDE_L.frontK + "배 · 오른쪽 아래 — " + _r(fb[0] - 3 * GAP) + "," + _r(-fb[1]) + " ~ " + _r(fb[2] - 3 * GAP) + "," + _r(-fb[3]) +
             " (원래 " + _r(fa[0] - GAP) + "," + _r(-fa[1]) + " ~ " + _r(fa[2] - GAP) + "," + _r(-fa[3]) + ")");
    keys.push("TEXT_R", "FRONT_R"); made.TEXT_R = TR; made.FRONT_R = FR;

    // ③ 눈 바닥 그룹 — SNOW 표. 오른쪽 판 → 왼쪽 판 (대지 4~)
    var fRight = fa[2] - GAP, fBottom = -fa[3];             // FRONT 그림 오른쪽 아래 (FRONT_R 변환의 기준점)
    var snowRep = [];
    for (var sd = 0; sd < 2; sd++) {
      for (var sk = 0; sk < SNOW.kinds.length; sk++) {
        var kind = SNOW.kinds[sk], skey = "SNOW_" + kind + (sd ? "_R" : "");
        var sp = _abPos(keys.length);
        var SG = _snowGroup(L, "XC_" + skey, kind, sd === 1, sp[0], sp[1], fRight, fBottom);
        keys.push(skey); made[skey] = SG;
        var sb = _artBox(SG);
        snowRep.push(skey + " " + _r(sb[0] - sp[0]) + "~" + _r(sb[2] - sp[0]) + " · 위 " + _r(sp[1] - sb[1]));
      }
    }
    rep.push("눈 바닥: " + snowRep.join(" / "));


    doc.artboards[0].artboardRect = [0, 0, UNIT, -UNIT];
    for (var ab2 = 1; ab2 < keys.length; ab2++) {
      var ap = _abPos(ab2);
      doc.artboards.add([ap[0], ap[1], ap[0] + UNIT, ap[1] - UNIT]);
    }

    // ③ 내보내기 — 대지마다 투명 PNG (보드 미리보기) + .ai
    var out = (CFG && CFG.out) ? new Folder(CFG.out) : Folder.temp;
    var stage = new Folder(out.fsName + "/xmas_scene_build");
    if (!stage.exists) stage.create();
    var aiF = new File(stage.fsName + "/xmas_scene_art_v1.ai");
    var png = new ExportOptionsPNG24();
    png.horizontalScale = png.verticalScale = 100; png.transparency = true; png.antiAliasing = true; png.artBoardClipping = true;
    var pngs = [];
    for (var a = 0; a < keys.length; a++) {
      doc.artboards.setActiveArtboardIndex(a);
      var pf = new File(stage.fsName + "/" + keys[a] + ".png");
      doc.exportFile(pf, ExportType.PNG24, png);
      pngs.push(pf);
    }
    doc.artboards.setActiveArtboardIndex(0);
    var so = new IllustratorSaveOptions();
    so.compatibility = Compatibility.ILLUSTRATOR24; so.pdfCompatible = true;
    doc.saveAs(aiF, so);
    doc = _docNamed(aiF.name) || doc;

    // ④ 설치 — 훅이면 out 폴더(stage)에만, 아니면 확인 후 templates 에
    var install = !CFG && confirm("templates 에 xmas_scene_art_v1.ai · art_preview/xmas_scene_v1/ PNG " + keys.length + "장(" + keys.join("·") + ") 을 덮어쓸까요?\n\n" + rep.join("\n"));
    if (install) {
      var pv = new Folder(TEMPLATES + "/art_preview/xmas_scene_v1");
      if (!pv.exists) pv.create();
      aiF.copy(TEMPLATES + "/xmas_scene_art_v1.ai");
      for (var c = 0; c < pngs.length; c++) pngs[c].copy(pv.fsName + "/" + pngs[c].name);
      rep.push("templates 설치 완료");
    } else rep.push("작업 폴더: " + stage.fsName);
  } catch (e) {
    rep.push("실패: " + ((e && e.message) ? e.message : String(e)) + (e && e.line ? " (line " + e.line + ")" : ""));
  } finally {
    for (var o = 0; o < opened.length; o++) {              // 내가 연 SVG 만 이름으로 닫는다
      var od = _docNamed(opened[o]);
      if (od) { try { od.close(SaveOptions.DONOTSAVECHANGES); } catch (eO) {} }
    }
    if (doc) { try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eC) {} }
    app.userInteractionLevel = prevUIL;
  }
  if (CFG) { CFG.report = rep.join("\n"); $.global.__EVERSTORY_XMAS_SCENE_RESULT__ = CFG.report; }
  else alert(rep.join("\n"));


  // ── 도구 ────────────────────────────────────────────────
  function _docNamed(name) {
    for (var i = app.documents.length - 1; i >= 0; i--) {
      try { if (app.documents[i].name === name) return app.documents[i]; } catch (e) {}
    }
    return null;
  }
  // 글자 그룹 안 단어 그룹 둘 (폭 150 넘는 것) — 이름을 MERRY · CHRISTMAS 로 붙인다. 나머지 맨 위 패스 = 부스러기.
  //   반환 { list: [단어 그룹], slivers: [부스러기], left: ["MERRY 76" ...] (REF 기준 왼쪽 끝) }
  function _words(G) {
    var ref = G.pageItems.getByName("REF").geometricBounds, inner = null;
    for (var i = 0; i < G.groupItems.length; i++) inner = G.groupItems[i];   // REF 말고 그룹은 글자 그룹 하나
    var list = [], slivers = [], left = [];
    for (var j = 0; j < inner.pageItems.length; j++) {
      var it = inner.pageItems[j], b = it.geometricBounds;
      if (it.typename === "GroupItem" && (b[2] - b[0]) > 150) list.push(it);
      else slivers.push(it);
    }
    if (list.length !== 2) throw new Error("글자 그룹 안 단어가 " + list.length + "개입니다 (MERRY · CHRISTMAS 2개여야)");
    for (var k = 0; k < list.length; k++) {
      var wb = list[k].geometricBounds, cy = ref[1] - (wb[1] + wb[3]) / 2;
      list[k].name = (cy < 240) ? "MERRY" : "CHRISTMAS";
      left.push(list[k].name + " " + _r(wb[0] - ref[0]));
    }
    if (list[0].name === list[1].name) throw new Error("단어 둘이 같은 줄에 있습니다");
    return { list: list, slivers: slivers, left: left };
  }
  // REF 를 뺀 그림 bbox [L, T, R, B]
  // 눈 바닥 그룹 하나 — REF(카드 정사각, 왼쪽 위 = (ox, oy)) + 범프 모양. side = 사진 왼쪽 판이면 둔덕을 FRONT_R 변환으로.
  //   만드는 순서: 띠 → 둔덕 (한 색이라 순서는 상관없다).
  function _snowGroup(layer, name, kind, sideL, ox, oy, fRight, fBottom) {
    var G = layer.groupItems.add(); G.name = name;
    var ref = G.pathItems.rectangle(oy, ox, UNIT, UNIT); ref.filled = false; ref.stroked = false; ref.name = "REF";
    var full = kind.charAt(0) === "F", fill = SNOW.white, k = SIDE_L.frontK;
    function bump(cx, top, r, hex) {                       // 원 + 가운데에서 아래까지 사각 (SVG 좌표 → 문서 좌표 y 위)
      var cy = top + r;
      _hexFill(G.pathItems.ellipse(oy - (cy - r), ox + cx - r, 2 * r, 2 * r), hex);
      _hexFill(G.pathItems.rectangle(oy - cy, ox + cx - r, 2 * r, Math.max(1, SNOW.bottom - cy)), hex);
    }
    function mound(hex) {
      for (var i = 0; i < SNOW.mound.length; i++) {
        var b = SNOW.mound[i], cx = b[0], top = b[1], r = b[2];
        if (sideL) {                                       // FRONT_R 과 같은 변환 — 오른쪽 아래 기준 k 배
          cx = SIDE_L.frontRight - (fRight - cx) * k;
          var cy = SIDE_L.frontBottom - (fBottom - (top + r)) * k;
          r = r * k; top = cy - r;
        }
        bump(cx, top, r, hex);
      }
    }
    function band(hex) {
      var B = SNOW.band;
      for (var i = 0; i < B.n; i++) bump(B.x0 + i * B.step, B.top + (i % 2 ? B.alt : 0), B.r, hex);
    }
    if (full) band(fill);
    mound(fill);
    return G;
  }
  // 대지 자리 — 4개씩 한 줄 (왼쪽 위 = (열·GAP, -줄·GAP)). 한 줄에 다 놓으면(8개↑) Illustrator 캔버스(16383pt)를 넘어 'CoOA' 오류 (11-13)
  function _abPos(i) { return [(i % 4) * GAP, -Math.floor(i / 4) * GAP]; }
  function _hexFill(item, hex) {
    var c = new RGBColor();
    c.red = parseInt(hex.substr(0, 2), 16); c.green = parseInt(hex.substr(2, 2), 16); c.blue = parseInt(hex.substr(4, 2), 16);
    item.filled = true; item.fillColor = c; item.stroked = false;
    return item;
  }

  function _unionBox(items) {
    var b = null;
    for (var i = 0; i < items.length; i++) {
      var g = items[i].geometricBounds;
      if (!b) b = [g[0], g[1], g[2], g[3]];
      else { b[0] = Math.min(b[0], g[0]); b[1] = Math.max(b[1], g[1]); b[2] = Math.max(b[2], g[2]); b[3] = Math.min(b[3], g[3]); }
    }
    return b;
  }

  function _artBox(G) {
    var b = null;
    for (var i = 0; i < G.pageItems.length; i++) {
      var it = G.pageItems[i];
      if (it.name === "REF") continue;
      var g = it.geometricBounds;
      if (!b) b = [g[0], g[1], g[2], g[3]];
      else { b[0] = Math.min(b[0], g[0]); b[1] = Math.max(b[1], g[1]); b[2] = Math.max(b[2], g[2]); b[3] = Math.min(b[3], g[3]); }
    }
    return b;
  }
  function _countLeaves(item) {
    if (item.typename === "GroupItem") {
      var n = 0;
      for (var i = 0; i < item.pageItems.length; i++) n += _countLeaves(item.pageItems[i]);
      return n;
    }
    return 1;
  }
  function _bboxText(item, ab) {
    var b = item.geometricBounds;
    return _r(b[0] - ab[0]) + "," + _r(ab[1] - b[1]) + " ~ " + _r(b[2] - ab[0]) + "," + _r(ab[1] - b[3]);
  }
  function _noStroke(item) {
    if (item.typename === "GroupItem") { for (var i = 0; i < item.pageItems.length; i++) _noStroke(item.pageItems[i]); return; }
    if (item.typename === "CompoundPathItem") { for (var j = 0; j < item.pathItems.length; j++) _noStroke(item.pathItems[j]); return; }
    if (item.typename === "PathItem" && item.stroked && item.name !== "REF") throw new Error("선이 남은 패스가 있습니다");
  }
  function _r(v) { return String(Math.round(v * 10) / 10); }
})();
