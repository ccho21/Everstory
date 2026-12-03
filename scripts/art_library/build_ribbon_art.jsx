// ═══════════════════════════════════════════════════════════════
//  Everstory 리본 띠 — templates/ribbon_art_v1.ai 만들기 (2026-11-27)
//
//  Composed 사진 스티커(큰 것) 아래에 두르는 "Merry Christmas" 리본 그림 라이브러리.
//  쓰는 곳: Everstory_range.jsx COMPOSED_RIBBONS · _drawRibbonBand (주문 보드 구성 미리보기의 "리본 띠").
//
//  입력: assets/xmas_ribbon/ribbon_merry.svg (176 × 57 단위 — scripts/art_library/ribbon/build_svg.py 가 만든다)
//  결과:
//   · templates/ribbon_art_v1.ai — 맨 위 그룹 "RIBBON MERRY" (이름은 빈칸, 밑줄 아님 — alphabet/deco 라이브러리와 같은 규칙)
//   · templates/art_preview/ribbon_art_v1/RIBBON_MERRY.png — 주문 보드 미리보기 (투명 바탕, 4배)
//
//  사용: File → Scripts → Other Script → 이 파일 (확인 창에서 "예"를 눌러야 templates 에 덮어쓴다).
//        테스트 훅 $.global.__EVERSTORY_RIBBON_BUILD__ = { out: "<폴더>" } → 그 폴더에 쓰고 요약을 cfg.report 에
//        (out 을 templates 폴더로 주면 확인 창 없이 설치).
//  함정: app.open 이 돌려준 핸들이 엉뚱한 문서일 수 있어 이름으로 다시 찾고, 닫을 때도 내가 연 이름만 닫는다.
// ═══════════════════════════════════════════════════════════════

// #target illustrator

(function () {
  var CFG = $.global.__EVERSTORY_RIBBON_BUILD__ || null;
  $.global.__EVERSTORY_RIBBON_BUILD__ = undefined;
  var SCRIPT_DIR = (new File($.fileName)).parent;          // scripts/art_library
  var REPO = SCRIPT_DIR.parent.parent;                     // 포토샵누끼
  var SRC = REPO.fsName + "/assets/xmas_ribbon/ribbon_merry.svg";
  var OUT = (CFG && CFG.out) ? String(CFG.out) : REPO.fsName + "/templates";
  var LIB_NAME = "ribbon_art_v1.ai", GROUP = "RIBBON MERRY", PNG_NAME = "RIBBON_MERRY.png";
  var W = 176, H = 57, PNG_SCALE = 400;

  if (!CFG && !confirm("templates/" + LIB_NAME + " 과 미리보기 PNG 를 덮어씁니다. 계속할까요?")) return;

  function _docNamed(name) {
    for (var i = 0; i < app.documents.length; i++) if (app.documents[i].name === name) return app.documents[i];
    return null;
  }
  function _closeNamed(name) {
    var d = _docNamed(name);
    if (d) { try { d.close(SaveOptions.DONOTSAVECHANGES); } catch (e) {} }
  }

  var prevUIL = app.userInteractionLevel;
  app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
  var rep = [], svgName = null, libDocName = null;
  try {
    var srcF = new File(SRC);
    if (!srcF.exists) throw new Error("assets/xmas_ribbon/ribbon_merry.svg 가 없습니다 — scripts/art_library/ribbon/build_svg.py 먼저");
    app.open(srcF);
    var svg = _docNamed(srcF.name);
    if (!svg) throw new Error("SVG 를 열었는데 문서를 못 찾았습니다");
    svgName = srcF.name;

    var lib = app.documents.add(DocumentColorSpace.RGB, W, H);
    libDocName = lib.name;
    var L = lib.layers[0]; L.name = "art";
    var ab = lib.artboards[0].artboardRect;                // [L, T, R, B] y 위

    // SVG 맨 위 조각을 전부 새 문서 레이어로 복제 (다른 문서로는 레이어에만) → 그룹 하나로 묶는다
    var items = [], i;
    for (i = 0; i < svg.layers[0].pageItems.length; i++) items.push(svg.layers[0].pageItems[i]);
    if (!items.length) throw new Error("SVG 에 그림이 없습니다");
    var g = L.groupItems.add();
    for (i = items.length - 1; i >= 0; i--) {              // 뒤 조각부터 → 앞뒤 순서 유지
      var d = items[i].duplicate(L, ElementPlacement.PLACEATBEGINNING);
      d.move(g, ElementPlacement.PLACEATBEGINNING);
    }
    g.name = GROUP;
    var gb = g.geometricBounds;
    var gw = gb[2] - gb[0], gh = gb[1] - gb[3];
    if (Math.abs(gw - W) > 0.5 || Math.abs(gh - H) > 0.5) throw new Error("그림 크기가 " + W + " × " + H + " 가 아닙니다 (" + gw.toFixed(2) + " × " + gh.toFixed(2) + ")");
    g.translate(ab[0] - gb[0], ab[1] - gb[1]);
    rep.push("그룹 " + GROUP + " · " + gw.toFixed(2) + " × " + gh.toFixed(2) + " · 조각 " + g.pageItems.length);

    // 미리보기 PNG (저장 전에 — 내보내기가 문서를 '저장 안 됨' 으로 만든다)
    var pngDir = new Folder(OUT + "/art_preview/ribbon_art_v1");
    if (!pngDir.exists) pngDir.create();
    var po = new ExportOptionsPNG24();
    po.transparency = true; po.artBoardClipping = true; po.antiAliasing = true;
    po.horizontalScale = PNG_SCALE; po.verticalScale = PNG_SCALE;
    var pngF = new File(pngDir.fsName + "/" + PNG_NAME);
    lib.exportFile(pngF, ExportType.PNG24, po);
    rep.push("PNG " + pngF.fsName);

    var so = new IllustratorSaveOptions();
    so.pdfCompatible = false; so.compressed = true;
    var libF = new File(OUT + "/" + LIB_NAME);
    lib.saveAs(libF, so);
    libDocName = libF.name;
    rep.push("AI " + libF.fsName);
  } catch (e) {
    rep.push("ERROR: " + ((e && e.message) ? e.message : String(e)) + (e && e.line ? " (line " + e.line + ")" : ""));
  } finally {
    if (svgName) _closeNamed(svgName);
    if (libDocName) _closeNamed(libDocName);
    app.userInteractionLevel = prevUIL;
  }
  if (CFG) CFG.report = rep.join("\n");
  else alert(rep.join("\n"));
})();
