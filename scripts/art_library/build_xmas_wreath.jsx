// ═══════════════════════════════════════════════════════════════
//  Everstory 크리스마스 12 리스 — templates/xmas_wreath_art_v1.ai 만들기 (2026-11-14)
//
//  입력: assets/xmas_wreath/festive_green_striped_wreath.svg — 사용자가 준 "Festive Green Striped Wreath.svg"
//        (viewBox 1254 정사각, 크림 바탕 · 초록 사선 줄무늬 리스 + 위 빨간 리본 · 아래 MERRY CHRISTMAS 초록, 리스 안 원 = 사진 자리).
//        사용자 (참고 이미지 = 리스 안에 산타 모자 아이 사진): "이것도 더해서 만들어보자. MERRY 는 빨간색 크리스마스는 초록색으로"
//
//  조각 나누기 (SVG 실측 — 이미지 트레이스 결과):
//   · 맨 위 단계 = 바탕 패스 1 (대지 전체 + 그림 자리마다 구멍 — 버린다, 바탕은 시트가 카드 색으로 칠한다)
//     + 그룹 1 (줄무늬 26조각 + 안에 리본 그룹 = 리스) + 글자 조각들 (낱글자 · 크림 속 구멍 조각 · M 가장자리 진초록 부스러기).
//   · 글자 = 위 끝이 LETTER_TOP 아래인 조각. 가운데 x 가 SPLIT_X 왼쪽 = MERRY · 오른쪽 = CHRISTMAS
//     (MERRY 의 Y 오른쪽 끝 491 · CHRISTMAS 의 C 왼쪽 끝 520).
//   · 색: MERRY = 리본 빨강 (SVG #c5040b) · CHRISTMAS = SVG 초록 그대로 (#085d31). 크림 조각(R·A 속 구멍)은 크림 그대로 —
//     바탕 카드도 같은 크림이라 구멍처럼 보인다.
//
//  결과:
//   · templates/xmas_wreath_art_v1.ai — 그룹 XW_FRONT (안에 WREATH · MERRY · CHRISTMAS + 칠 없는 기준 사각 REF = viewBox).
//     전부 사진 앞 (11-13 사용자 "겹치면 사진이 제일 뒤"). 사진 원 자리는 Everstory_xmas.jsx WREATH 표 (같은 SVG 단위 실측).
//   · templates/art_preview/xmas_wreath_v1/FRONT.png — 주문 보드 미리보기 (viewBox 전체, 투명 바탕, 1254px).
//
//  사용: File → Scripts → Other Script → 이 파일 (확인 창에서 "예"를 눌러야 templates 에 덮어쓴다).
//        테스트 훅 $.global.__EVERSTORY_XMAS_WREATH_BUILD__ = { out: "<폴더>" } → 그 폴더에만 쓰고 결과 요약을 cfg.report 에.
//  함정: app.open 이 돌려준 문서 핸들이 무효·엉뚱한 문서일 수 있어 이름으로 다시 찾고, 닫을 때도 이름을 확인한다
//        (사용자 문서가 열려 있다). 다른 문서로는 레이어에만 복제된다 (그룹 안으로 바로 넣으면 MRAP) → 레이어로 복제 후 옮긴다.
// ═══════════════════════════════════════════════════════════════

// #target illustrator

(function () {
  var CFG = $.global.__EVERSTORY_XMAS_WREATH_BUILD__ || null;
  $.global.__EVERSTORY_XMAS_WREATH_BUILD__ = undefined;
  var SCRIPT_DIR = (new File($.fileName)).parent;          // scripts/art_library
  var REPO = SCRIPT_DIR.parent.parent;                     // 포토샵누끼
  var SRC = REPO.fsName + "/assets/xmas_wreath/festive_green_striped_wreath.svg";
  var TEMPLATES = REPO.fsName + "/templates";
  var UNIT = 1254, MIN_GROUP_W = 300;
  var LETTER_TOP = 1050, SPLIT_X = 505;                    // 글자 줄 (SVG y 아래) · MERRY | CHRISTMAS 경계 x
  var COLORS = { merry: "C5040B", christmas: "085D31", cream: [252, 246, 236] };

  var prevUIL = app.userInteractionLevel;
  app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
  var doc = null, rep = [], opened = [];
  try {
    doc = app.documents.add(DocumentColorSpace.RGB, UNIT, UNIT);
    var docName = doc.name;
    var L = doc.layers[0]; L.name = "art";

    var srcF = new File(SRC);
    if (!srcF.exists) throw new Error("assets/xmas_wreath/festive_green_striped_wreath.svg 가 없습니다");
    app.open(srcF);
    var svg = _docNamed(srcF.name);
    if (!svg) throw new Error("SVG 를 열었는데 문서를 못 찾았습니다");
    opened.push(srcF.name);
    var ab = svg.artboards[0].artboardRect;                // [L, T, R, B] y 위
    if (Math.abs(ab[2] - ab[0] - UNIT) > 0.5 || Math.abs(ab[1] - ab[3] - UNIT) > 0.5)
      throw new Error("SVG 대지가 " + UNIT + " 정사각이 아닙니다 (" + (ab[2] - ab[0]) + " × " + (ab[1] - ab[3]) + ")");

    // ① 맨 위 단계 조각 나누기 (전체를 감싼 그룹 하나면 그 안으로) — 순서 = 앞 → 뒤 (pageItems 0 이 맨 앞)
    var top = [];
    for (var i = 0; i < svg.layers[0].pageItems.length; i++) top.push(svg.layers[0].pageItems[i]);
    while (top.length === 1 && top[0].typename === "GroupItem") {
      var inner = [];
      for (var j = 0; j < top[0].pageItems.length; j++) inner.push(top[0].pageItems[j]);
      top = inner;
    }
    var wreath = null, merry = [], xmas = [], dropped = 0, odd = [];
    for (var t = 0; t < top.length; t++) {
      var it = top[t], b = it.geometricBounds;
      var w = b[2] - b[0], h = b[1] - b[3], sy0 = ab[1] - b[1], cx = (b[0] + b[2]) / 2 - ab[0];
      if (w > UNIT - 2 && h > UNIT - 2) { dropped++; continue; }                 // 바탕 (대지 전체)
      if (it.typename === "GroupItem" && w >= MIN_GROUP_W) {
        if (wreath) throw new Error("큰 그룹이 둘 이상입니다 — SVG 구조가 바뀌었어요");
        wreath = it; continue;
      }
      if (sy0 > LETTER_TOP) { if (cx < SPLIT_X) merry.push(it); else xmas.push(it); continue; }
      odd.push(_r(b[0] - ab[0]) + "," + _r(sy0));
    }
    if (!wreath) throw new Error("리스 그룹(줄무늬 + 리본)을 못 찾았습니다");
    if (odd.length) throw new Error("어디에도 안 맞는 조각 " + odd.length + "개 (" + odd.join(" · ") + ") — SVG 구조가 바뀌었어요");
    if (merry.length < 5 || xmas.length < 9) throw new Error("글자 조각 수가 이상합니다 (MERRY " + merry.length + " · CHRISTMAS " + xmas.length + ")");

    // ② 새 문서로 — XW_FRONT [WREATH · MERRY · CHRISTMAS · REF] (REF 는 SVG 문서에서 만들어 같이 복제 — 원점이 달라도 안 어긋나게)
    var refSrc = svg.layers[0].pathItems.rectangle(ab[1], ab[0], UNIT, UNIT);
    refSrc.filled = false; refSrc.stroked = false; refSrc.name = "REF";
    var G = L.groupItems.add(); G.name = "XW_FRONT";
    var parts = [["WREATH", [wreath]], ["MERRY", merry], ["CHRISTMAS", xmas]], made = {};
    for (var p = 0; p < parts.length; p++) {
      var sub = L.groupItems.add(); sub.name = parts[p][0];
      for (var q = 0; q < parts[p][1].length; q++) {                             // 앞 → 뒤 순서대로 끝에 붙여 쌓는 순서를 지킨다
        var dup = parts[p][1][q].duplicate(L, ElementPlacement.PLACEATEND);
        dup.move(sub, ElementPlacement.PLACEATEND);
      }
      sub.move(G, ElementPlacement.PLACEATEND);
      made[parts[p][0]] = sub;
    }
    var rd = refSrc.duplicate(L, ElementPlacement.PLACEATEND);
    rd.move(G, ElementPlacement.PLACEATEND);
    refSrc.remove();
    app.activeDocument = svg;
    svg.close(SaveOptions.DONOTSAVECHANGES);
    opened.pop();
    doc = _docNamed(docName);
    app.activeDocument = doc;

    // REF 왼쪽 위 = (0, 0)
    var ref = G.pageItems.getByName("REF"), rb = ref.geometricBounds;
    G.translate(0 - rb[0], 0 - rb[1]);
    var r2 = ref.geometricBounds;
    if (Math.abs(r2[2] - r2[0] - UNIT) > 0.01 || Math.abs(r2[1] - r2[3] - UNIT) > 0.01) throw new Error("REF 크기가 " + UNIT + " 이 아닙니다");
    _noStroke(G);

    // ③ 글자 색 — MERRY 빨강 · CHRISTMAS 초록 (크림 속 구멍은 그대로)
    var nm = _paint(made.MERRY, COLORS.merry), nc = _paint(made.CHRISTMAS, COLORS.christmas);
    rep.push("WREATH: 조각 " + _countLeaves(made.WREATH) + " · bbox " + _bboxText(made.WREATH));
    rep.push("MERRY: 조각 " + merry.length + " (빨강 #" + COLORS.merry + " " + nm.painted + " · 크림 그대로 " + nm.cream + ") · bbox " + _bboxText(made.MERRY));
    rep.push("CHRISTMAS: 조각 " + xmas.length + " (초록 #" + COLORS.christmas + " " + nc.painted + " · 크림 그대로 " + nc.cream + ") · bbox " + _bboxText(made.CHRISTMAS));
    rep.push("버린 조각 " + dropped + " (구멍 뚫린 바탕)");

    doc.artboards[0].artboardRect = [0, 0, UNIT, -UNIT];

    // ④ 내보내기 — 투명 PNG (보드 미리보기) + .ai
    var out = (CFG && CFG.out) ? new Folder(CFG.out) : Folder.temp;
    var stage = new Folder(out.fsName + "/xmas_wreath_build");
    if (!stage.exists) stage.create();
    var aiF = new File(stage.fsName + "/xmas_wreath_art_v1.ai");
    var png = new ExportOptionsPNG24();
    png.horizontalScale = png.verticalScale = 100; png.transparency = true; png.antiAliasing = true; png.artBoardClipping = true;
    var pf = new File(stage.fsName + "/FRONT.png");
    doc.exportFile(pf, ExportType.PNG24, png);
    var so = new IllustratorSaveOptions();
    so.compatibility = Compatibility.ILLUSTRATOR24; so.pdfCompatible = true;
    doc.saveAs(aiF, so);
    doc = _docNamed(aiF.name) || doc;

    // ⑤ 설치 — 훅이면 out 폴더(stage)에만, 아니면 확인 후 templates 에
    var install = !CFG && confirm("templates 에 xmas_wreath_art_v1.ai · art_preview/xmas_wreath_v1/FRONT.png 를 덮어쓸까요?\n\n" + rep.join("\n"));
    if (install) {
      var pv = new Folder(TEMPLATES + "/art_preview/xmas_wreath_v1");
      if (!pv.exists) pv.create();
      aiF.copy(TEMPLATES + "/xmas_wreath_art_v1.ai");
      pf.copy(pv.fsName + "/FRONT.png");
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
  if (CFG) { CFG.report = rep.join("\n"); $.global.__EVERSTORY_XMAS_WREATH_RESULT__ = CFG.report; }
  else alert(rep.join("\n"));


  // ── 도구 ────────────────────────────────────────────────
  function _docNamed(name) {
    for (var i = app.documents.length - 1; i >= 0; i--) {
      try { if (app.documents[i].name === name) return app.documents[i]; } catch (e) {}
    }
    return null;
  }
  // 크림이 아닌 칠을 hex 로 — 반환 { painted, cream } (패스 수)
  function _paint(item, hex) {
    var n = { painted: 0, cream: 0 };
    (function walk(it) {
      if (it.typename === "GroupItem") { for (var i = 0; i < it.pageItems.length; i++) walk(it.pageItems[i]); return; }
      if (it.typename === "CompoundPathItem") {
        var cream = _isCream(it.pathItems[0]);
        for (var j = 0; j < it.pathItems.length; j++) { if (!cream) _hexFill(it.pathItems[j], hex); }
        if (cream) n.cream++; else n.painted++;
        return;
      }
      if (it.typename === "PathItem") {
        if (_isCream(it)) n.cream++; else { _hexFill(it, hex); n.painted++; }
      }
    })(item);
    return n;
  }
  function _isCream(pathItem) {
    if (!pathItem.filled) return false;
    var c = pathItem.fillColor;
    if (c.typename !== "RGBColor") return false;
    var k = COLORS.cream;
    return Math.abs(c.red - k[0]) + Math.abs(c.green - k[1]) + Math.abs(c.blue - k[2]) < 30;
  }
  function _hexFill(item, hex) {
    var c = new RGBColor();
    c.red = parseInt(hex.substr(0, 2), 16); c.green = parseInt(hex.substr(2, 2), 16); c.blue = parseInt(hex.substr(4, 2), 16);
    item.filled = true; item.fillColor = c; item.stroked = false;
    return item;
  }
  function _countLeaves(item) {
    if (item.typename === "GroupItem") {
      var n = 0;
      for (var i = 0; i < item.pageItems.length; i++) n += _countLeaves(item.pageItems[i]);
      return n;
    }
    return 1;
  }
  function _bboxText(item) {                               // 문서 원점 = REF 왼쪽 위 (y 위) → SVG 단위 (y 아래)
    var b = item.geometricBounds;
    return _r(b[0]) + "," + _r(-b[1]) + " ~ " + _r(b[2]) + "," + _r(-b[3]);
  }
  function _noStroke(item) {
    if (item.typename === "GroupItem") { for (var i = 0; i < item.pageItems.length; i++) _noStroke(item.pageItems[i]); return; }
    if (item.typename === "CompoundPathItem") { for (var j = 0; j < item.pathItems.length; j++) _noStroke(item.pathItems[j]); return; }
    if (item.typename === "PathItem" && item.stroked && item.name !== "REF") throw new Error("선이 남은 패스가 있습니다");
  }
  function _r(v) { return String(Math.round(v * 10) / 10); }
})();
