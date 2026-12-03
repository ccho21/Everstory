// ═══════════════════════════════════════════════════════════════
//  Everstory 크리스마스 13 홀리데이 카드 — templates/xmas_holiday_art_v1.ai 만들기 (2026-11-19)
//
//  입력: assets/xmas_holiday/holiday_card_no_photo.svg — 사용자가 준 "a_clean_flat_vector_style_holiday_card_no_photo.svg"
//        (viewBox 1122 × 1402 세로 카드, 청록 바탕 · 위 MERRY CHRISTMAS + Warm Holiday Wishes(양옆 선) · 가운데 머리 없는
//        만세 산타 몸 + 머리 양옆 반짝 선 · 아래 "With love," + 이름 "Olivia").
//        사용자: "얼굴 누끼나 목까지 누끼를 딴 사진을 여기에 더할 수 있게 … 주문보드에 크리스마스 옵션으로"
//
//  조각 나누기 (SVG 실측):
//   · 맨 위 단계 = 바탕 패스 1 (대지 전체 + 글자 자리마다 구멍 — 버린다, 바탕은 시트가 카드 색으로 칠한다)
//     + 낱글자·선·반짝 선 조각 (크림) + 글자 속 구멍 조각 (바탕과 같은 청록) + 그룹 1 (산타 몸).
//   · 자리로 나눈다 (SVG y 아래): 아래 끝이 TEXT_BOTTOM 위 = 위 글자 줄 · SPARK_TOP~SPARK_BOTTOM = 반짝 선 6개 ·
//     위 끝이 LOVE_TOP 아래 = 아래 글자 — 그 중 위 끝이 NAME_TOP 위 = "With love," · 아래 = 이름 "Olivia" (버린다 — 이름은
//     시트가 고객 이름으로 다시 쓴다, Everstory_xmas.jsx HOLIDAY 표).
//
//  결과:
//   · templates/xmas_holiday_art_v1.ai — 그룹 XH_BODY (산타 몸 + 칠 없는 기준 사각 REF = viewBox) — **사진 뒤** ·
//     XH_FRONT (TEXT · SPARK + REF) — 사진 앞 · XH_LOVE ("With love," + REF) — 이름이 있을 때만.
//     11-20 사용자 "얼굴이 산타 일러스트보다 앞에 레이어에 있어야" → 산타 몸만 사진 뒤로 뺐다 (처음엔 몸도 XH_FRONT 안 = 사진 앞).
//     글자·반짝 선은 사진과 안 겹치지만 겹치게 되면 앞 (11-13 "겹치면 사진이 제일 뒤" — 이 디자인의 예외는 산타 몸뿐).
//   · templates/art_preview/xmas_holiday_v1/BODY.png · FRONT.png · LOVE.png — 대지마다 (viewBox 전체, 투명 바탕, 1122 × 1402)
//     + TEXT.png · SPARK.png = XH_FRONT 를 반으로 (11-24) — 주문 보드 미리보기는 TEXT · SPARK · LOVE 를 쓴다 (이름이 없으면 반짝 선만
//     산타를 따라 옮긴다 — Everstory_xmas.jsx HOLIDAY *NoName). FRONT.png = 둘을 합친 것 (미리보기는 안 씀, 확인용).
//
//  사용: File → Scripts → Other Script → 이 파일 (확인 창에서 "예"를 눌러야 templates 에 덮어쓴다).
//        테스트 훅 $.global.__EVERSTORY_XMAS_HOLIDAY_BUILD__ = { out: "<폴더>" } → 그 폴더에만 쓰고 결과 요약을 cfg.report 에.
//  함정: app.open 이 돌려준 문서 핸들이 무효·엉뚱한 문서일 수 있어 이름으로 다시 찾고, 닫을 때도 이름을 확인한다
//        (사용자 문서가 열려 있다). 다른 문서로는 레이어에만 복제된다 (그룹 안으로 바로 넣으면 MRAP) → 레이어로 복제 후 옮긴다.
// ═══════════════════════════════════════════════════════════════

// #target illustrator

(function () {
  var CFG = $.global.__EVERSTORY_XMAS_HOLIDAY_BUILD__ || null;
  $.global.__EVERSTORY_XMAS_HOLIDAY_BUILD__ = undefined;
  var SCRIPT_DIR = (new File($.fileName)).parent;          // scripts/art_library
  var REPO = SCRIPT_DIR.parent.parent;                     // 포토샵누끼
  var SRC = REPO.fsName + "/assets/xmas_holiday/holiday_card_no_photo.svg";
  var TEMPLATES = REPO.fsName + "/templates";
  var UNIT_W = 1122, UNIT_H = 1402, GAP = 1300, MIN_GROUP_W = 300;
  // 자리 (SVG y 아래) — 위 글자 줄 아래 끝 318 · 반짝 선 457~644 · "With love," 1200~1237 · "Olivia" 1250~1329
  var TEXT_BOTTOM = 360, SPARK_TOP = 440, SPARK_BOTTOM = 660, LOVE_TOP = 1190, NAME_TOP = 1245;

  var prevUIL = app.userInteractionLevel;
  app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
  var doc = null, rep = [], opened = [];
  try {
    doc = app.documents.add(DocumentColorSpace.RGB, UNIT_W, UNIT_H);
    var docName = doc.name;
    var L = doc.layers[0]; L.name = "art";

    var srcF = new File(SRC);
    if (!srcF.exists) throw new Error("assets/xmas_holiday/holiday_card_no_photo.svg 가 없습니다");
    app.open(srcF);
    var svg = _docNamed(srcF.name);
    if (!svg) throw new Error("SVG 를 열었는데 문서를 못 찾았습니다");
    opened.push(srcF.name);
    var ab = svg.artboards[0].artboardRect;                // [L, T, R, B] y 위
    if (Math.abs(ab[2] - ab[0] - UNIT_W) > 0.5 || Math.abs(ab[1] - ab[3] - UNIT_H) > 0.5)
      throw new Error("SVG 대지가 " + UNIT_W + " × " + UNIT_H + " 이 아닙니다 (" + (ab[2] - ab[0]) + " × " + (ab[1] - ab[3]) + ")");

    // ① 맨 위 단계 조각 나누기 (전체를 감싼 그룹 하나면 그 안으로) — 순서 = 앞 → 뒤 (pageItems 0 이 맨 앞)
    var top = [];
    for (var i = 0; i < svg.layers[0].pageItems.length; i++) top.push(svg.layers[0].pageItems[i]);
    while (top.length === 1 && top[0].typename === "GroupItem") {
      var inner = [];
      for (var j = 0; j < top[0].pageItems.length; j++) inner.push(top[0].pageItems[j]);
      top = inner;
    }
    var body = null, text = [], spark = [], love = [], nameN = 0, dropped = 0, odd = [];
    for (var t = 0; t < top.length; t++) {
      var it = top[t], b = it.geometricBounds;
      var w = b[2] - b[0], h = b[1] - b[3], sy0 = ab[1] - b[1], sy1 = ab[1] - b[3];
      if (w > UNIT_W - 2 && h > UNIT_H - 2) { dropped++; continue; }             // 바탕 (대지 전체)
      if (it.typename === "GroupItem" && w >= MIN_GROUP_W) {
        if (body) throw new Error("큰 그룹이 둘 이상입니다 — SVG 구조가 바뀌었어요");
        body = it; continue;
      }
      if (sy1 < TEXT_BOTTOM) { text.push(it); continue; }
      if (sy0 > SPARK_TOP && sy1 < SPARK_BOTTOM) { spark.push(it); continue; }
      if (sy0 > LOVE_TOP) { if (sy0 < NAME_TOP) love.push(it); else nameN++; continue; }
      odd.push(_r(b[0] - ab[0]) + "," + _r(sy0));
    }
    if (!body) throw new Error("산타 몸 그룹을 못 찾았습니다");
    if (odd.length) throw new Error("어디에도 안 맞는 조각 " + odd.length + "개 (" + odd.join(" · ") + ") — SVG 구조가 바뀌었어요");
    if (text.length < 40 || spark.length !== 6 || love.length < 10 || nameN < 6)
      throw new Error("조각 수가 이상합니다 (위 글자 " + text.length + " · 반짝 선 " + spark.length + " · With love " + love.length + " · 이름 " + nameN + ")");

    // ② 새 문서로 — XH_BODY [BODY · REF] · XH_FRONT [TEXT · SPARK · REF] · XH_LOVE [LOVE · REF]
    //    (REF 는 SVG 문서에서 만들어 같이 복제 — 원점이 달라도 안 어긋나게)
    var groups = [["XH_BODY", [["BODY", [body]]]], ["XH_FRONT", [["TEXT", text], ["SPARK", spark]]], ["XH_LOVE", [["LOVE", love]]]];
    var made = {}, keys = [];
    for (var g = 0; g < groups.length; g++) {
      var refSrc = svg.layers[0].pathItems.rectangle(ab[1], ab[0], UNIT_W, UNIT_H);
      refSrc.filled = false; refSrc.stroked = false; refSrc.name = "REF";
      var G = L.groupItems.add(); G.name = groups[g][0];
      var parts = groups[g][1];
      for (var p = 0; p < parts.length; p++) {
        var sub = L.groupItems.add(); sub.name = parts[p][0];
        for (var q = 0; q < parts[p][1].length; q++) {                           // 앞 → 뒤 순서대로 끝에 붙여 쌓는 순서를 지킨다
          var dup = parts[p][1][q].duplicate(L, ElementPlacement.PLACEATEND);
          dup.move(sub, ElementPlacement.PLACEATEND);
        }
        sub.move(G, ElementPlacement.PLACEATEND);
        made[parts[p][0]] = sub;
      }
      var rd = refSrc.duplicate(L, ElementPlacement.PLACEATEND);
      rd.move(G, ElementPlacement.PLACEATEND);
      refSrc.remove();
      made[groups[g][0]] = G; keys.push(groups[g][0]);
    }
    app.activeDocument = svg;
    svg.close(SaveOptions.DONOTSAVECHANGES);
    opened.pop();
    doc = _docNamed(docName);
    app.activeDocument = doc;

    // 그룹마다 REF 왼쪽 위 = (n × GAP, 0) — 대지 하나씩
    for (var k = 0; k < keys.length; k++) {
      var GG = made[keys[k]], ref = GG.pageItems.getByName("REF"), rb = ref.geometricBounds;
      GG.translate(k * GAP - rb[0], 0 - rb[1]);
      var r2 = ref.geometricBounds;
      if (Math.abs(r2[2] - r2[0] - UNIT_W) > 0.01 || Math.abs(r2[1] - r2[3] - UNIT_H) > 0.01) throw new Error("REF 크기가 " + UNIT_W + " × " + UNIT_H + " 이 아닙니다");
      _noStroke(GG);
    }
    rep.push("BODY (산타 몸 — 사진 뒤): 조각 " + _countLeaves(made.BODY) + " · bbox " + _bboxText(made.BODY, 0));
    rep.push("TEXT (MERRY CHRISTMAS · Warm Holiday Wishes · 선): 조각 " + text.length + " · bbox " + _bboxText(made.TEXT, GAP));
    rep.push("SPARK (반짝 선): 조각 " + spark.length + " · bbox " + _bboxText(made.SPARK, GAP));
    rep.push("LOVE (With love,): 조각 " + love.length + " · bbox " + _bboxText(made.LOVE, 2 * GAP));
    rep.push("버린 조각: 바탕 " + dropped + " (구멍 뚫린 청록) · 이름 Olivia " + nameN + " (시트가 고객 이름으로 다시 쓴다)");

    doc.artboards[0].artboardRect = [0, 0, UNIT_W, -UNIT_H];
    for (var a2 = 1; a2 < keys.length; a2++) doc.artboards.add([a2 * GAP, 0, a2 * GAP + UNIT_W, -UNIT_H]);

    // ③ 내보내기 — 대지마다 투명 PNG (보드 미리보기) + .ai
    var out = (CFG && CFG.out) ? new Folder(CFG.out) : Folder.temp;
    var stage = new Folder(out.fsName + "/xmas_holiday_build");
    if (!stage.exists) stage.create();
    var aiF = new File(stage.fsName + "/xmas_holiday_art_v1.ai");
    var png = new ExportOptionsPNG24();
    png.horizontalScale = png.verticalScale = 100; png.transparency = true; png.antiAliasing = true; png.artBoardClipping = true;
    var pngs = [];
    for (var a = 0; a < keys.length; a++) {
      doc.artboards.setActiveArtboardIndex(a);
      var pf = new File(stage.fsName + "/" + keys[a].replace(/^XH_/, "") + ".png");
      doc.exportFile(pf, ExportType.PNG24, png);
      pngs.push(pf);
    }
    // XH_FRONT 를 위 글자 TEXT · 반짝 선 SPARK 로도 한 장씩 (11-24 — 이름 없을 때 보드 미리보기가 반짝 선만 산타 따라 옮긴다).
    // 같은 대지에서 다른 하나를 숨기고 내보낸다 — .ai 는 그대로 (숨김은 되돌린다)
    var fi = 0;
    for (var a3 = 0; a3 < keys.length; a3++) if (keys[a3] === "XH_FRONT") fi = a3;
    doc.artboards.setActiveArtboardIndex(fi);
    var halves = [["TEXT", "SPARK"], ["SPARK", "TEXT"]];
    for (var hv = 0; hv < halves.length; hv++) {
      made[halves[hv][1]].hidden = true;
      var hf = new File(stage.fsName + "/" + halves[hv][0] + ".png");
      doc.exportFile(hf, ExportType.PNG24, png);
      made[halves[hv][1]].hidden = false;
      pngs.push(hf);
    }
    doc.artboards.setActiveArtboardIndex(0);
    var so = new IllustratorSaveOptions();
    so.compatibility = Compatibility.ILLUSTRATOR24; so.pdfCompatible = true;
    doc.saveAs(aiF, so);
    doc = _docNamed(aiF.name) || doc;

    // ④ 설치 — 훅이면 out 폴더(stage)에만, 아니면 확인 후 templates 에
    var install = !CFG && confirm("templates 에 xmas_holiday_art_v1.ai · art_preview/xmas_holiday_v1/ PNG " + pngs.length + "장 을 덮어쓸까요?\n\n" + rep.join("\n"));
    if (install) {
      var pv = new Folder(TEMPLATES + "/art_preview/xmas_holiday_v1");
      if (!pv.exists) pv.create();
      aiF.copy(TEMPLATES + "/xmas_holiday_art_v1.ai");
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
  if (CFG) { CFG.report = rep.join("\n"); $.global.__EVERSTORY_XMAS_HOLIDAY_RESULT__ = CFG.report; }
  else alert(rep.join("\n"));


  // ── 도구 ────────────────────────────────────────────────
  function _docNamed(name) {
    for (var i = app.documents.length - 1; i >= 0; i--) {
      try { if (app.documents[i].name === name) return app.documents[i]; } catch (e) {}
    }
    return null;
  }
  function _countLeaves(item) {
    if (item.typename === "GroupItem") {
      var n = 0;
      for (var i = 0; i < item.pageItems.length; i++) n += _countLeaves(item.pageItems[i]);
      return n;
    }
    return 1;
  }
  function _bboxText(item, ox) {                           // 문서 원점 = REF 왼쪽 위 (ox, 0) (y 위) → SVG 단위 (y 아래)
    var b = item.geometricBounds;
    return _r(b[0] - ox) + "," + _r(-b[1]) + " ~ " + _r(b[2] - ox) + "," + _r(-b[3]);
  }
  function _noStroke(item) {
    if (item.typename === "GroupItem") { for (var i = 0; i < item.pageItems.length; i++) _noStroke(item.pageItems[i]); return; }
    if (item.typename === "CompoundPathItem") { for (var j = 0; j < item.pathItems.length; j++) _noStroke(item.pathItems[j]); return; }
    if (item.typename === "PathItem" && item.stroked && item.name !== "REF") throw new Error("선이 남은 패스가 있습니다");
  }
  function _r(v) { return String(Math.round(v * 10) / 10); }
})();
