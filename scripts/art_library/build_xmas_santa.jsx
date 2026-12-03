// ═══════════════════════════════════════════════════════════════
//  Everstory 크리스마스 10 산타 — templates/xmas_santa_art_v1.ai 만들기 (2026-11-06)
//
//  입력: assets/xmas_santa/santa_body.svg  — 사용자가 준 "Faceless Santa with Gift and Wave.svg" (viewBox 683.34 × 849.45,
//                                            목 칼라 위가 빈 산타 몸 — 얼굴 누끼를 칼라 위에 앉힌다)
//        assets/xmas_santa/santa_hat.svg   — 사용자가 준 "Minimalist Santa Hat Vector.svg" (viewBox 1053.62 × 642.62, 방울 포함)
//        사용자: "이 두개를 이용해서 얼굴을 붙이는것도 가능한가? 하나는 모자고 하나는 산타 몸인데" (11-06 시안 → 얼굴 1.25배 확정)
//
//  결과: templates/xmas_santa_art_v1.ai — 그룹 4개 (좌표 = 그림 SVG 단위 1:1, 기준 사각 REF 왼쪽 위 = SVG (0, 0)):
//   · XS_BODY  = 몸 그림 + REF (칠 없는 viewBox 사각)        · XS_HAT  = 모자 그림 + REF
//   · XS_BODY_SIL = 몸 조각을 합친 바깥 윤곽 하나 + REF        · XS_HAT_SIL = 모자 조각을 합친 바깥 윤곽 하나 + REF
//     (_SIL 은 시트에서 칼선을 만들 때 얼굴 윤곽과 합친다 — 매 칸 패스파인더를 덜 돌리려고 미리 합쳐 둔다)
//   주문 보드 미리보기는 이 .ai 가 아니라 assets SVG 를 서버가 바로 읽는다 (composed_preview.py _santa_draw).
//
//  사용: File → Scripts → Other Script → 이 파일 (확인 창에서 "예"를 눌러야 templates 에 덮어쓴다).
//        테스트 훅 $.global.__EVERSTORY_XMAS_SANTA_BUILD__ = { out: "<폴더>" } → 그 폴더에만 쓰고 결과 요약을 cfg.report 에.
//  함정: app.open 이 돌려준 문서 핸들이 무효·엉뚱한 문서일 수 있어 이름으로 다시 찾고, 닫을 때도 이름을 확인한다
//        (사용자 문서가 열려 있다). 다른 문서로는 레이어에만 복제된다 (그룹 안으로 바로 넣으면 MRAP) → 레이어로 복제 후 옮긴다.
// ═══════════════════════════════════════════════════════════════

// #target illustrator

(function () {
  var CFG = $.global.__EVERSTORY_XMAS_SANTA_BUILD__ || null;
  $.global.__EVERSTORY_XMAS_SANTA_BUILD__ = undefined;
  var SCRIPT_DIR = (new File($.fileName)).parent;          // scripts/art_library
  var REPO = SCRIPT_DIR.parent.parent;                     // 포토샵누끼
  var TEMPLATES = REPO.fsName + "/templates";
  var PARTS = [
    { key: "BODY", file: REPO.fsName + "/assets/xmas_santa/santa_body.svg", w: 683.34, h: 849.45, x: 0 },
    { key: "HAT",  file: REPO.fsName + "/assets/xmas_santa/santa_hat.svg",  w: 1053.62, h: 642.62, x: 800 }
  ];

  var prevUIL = app.userInteractionLevel;
  app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
  var doc = null, rep = [], opened = [];
  try {
    doc = app.documents.add(DocumentColorSpace.RGB, 2000, 1000);
    var docName = doc.name;
    var L = doc.layers[0]; L.name = "art";
    for (var p = 0; p < PARTS.length; p++) {
      var P = PARTS[p], f = new File(P.file);
      if (!f.exists) throw new Error(P.file + " 가 없습니다");
      app.open(f);
      var svg = _docNamed(f.name);
      if (!svg) throw new Error(f.name + " 를 열었는데 문서를 못 찾았습니다");
      opened.push(f.name);
      var ab = svg.artboards[0].artboardRect;              // [L, T, R, B] y 위
      if (Math.abs(ab[2] - ab[0] - P.w) > 0.5 || Math.abs(ab[1] - ab[3] - P.h) > 0.5)
        throw new Error(f.name + " 대지가 " + P.w + " × " + P.h + " 가 아닙니다 (" + (ab[2] - ab[0]) + " × " + (ab[1] - ab[3]) + ")");
      // 기준 사각 = SVG viewBox — SVG 문서에서 만들어 그림과 같이 복제한다 (두 문서의 원점이 달라도 어긋나지 않게)
      var refSrc = svg.layers[0].pathItems.rectangle(ab[1], ab[0], P.w, P.h);
      refSrc.filled = false; refSrc.stroked = false; refSrc.name = "REF";
      var items = [];
      for (var i = 0; i < svg.layers[0].pageItems.length; i++) items.push(svg.layers[0].pageItems[i]);
      var G = L.groupItems.add(); G.name = "XS_" + P.key;
      var n = 0;
      for (var k = items.length - 1; k >= 0; k--) {         // 아래부터 복제해 PLACEATBEGINNING → 겹침 순서 그대로
        var dup = items[k].duplicate(L, ElementPlacement.PLACEATEND);
        dup.move(G, ElementPlacement.PLACEATBEGINNING);
        if (items[k] !== refSrc) n++;
      }
      app.activeDocument = svg;
      svg.close(SaveOptions.DONOTSAVECHANGES);
      opened.pop();
      app.activeDocument = _docNamed(docName);
      // REF 왼쪽 위 = (P.x, 0)
      var ref = G.pageItems.getByName("REF");
      var rb = ref.geometricBounds;
      G.translate(P.x - rb[0], 0 - rb[1]);
      _noStroke(G);
      // 합친 바깥 윤곽 — 조각을 한 겹 그룹으로 펴서(중첩 그룹은 패스파인더가 따로 합친다) 1 만큼 부풀린 뒤 더하기 → 확장 →
      //   가장 큰 패스 + REF. SVG 조각이 서로 딱 맞닿기만 해서(장갑·소매·장화·모자 챙) 그대로 합치면 떨어진 조각이 된다 (11-06 실측)
      var S = G.duplicate(L, ElementPlacement.PLACEATEND);
      var sref = S.pageItems.getByName("REF");
      var refKeep = sref.duplicate(L, ElementPlacement.PLACEATEND);
      sref.remove();
      var leaves = [];
      _leafItems(S, leaves);
      var F = L.groupItems.add();
      for (var lv = 0; lv < leaves.length; lv++) leaves[lv].move(F, ElementPlacement.PLACEATEND);
      S.remove();
      F.applyEffect('<LiveEffect name="Adobe Offset Path"><Dict data="R mlim 4 R ofst 1 I jntp 0 "/></LiveEffect>');
      doc.selection = null;
      F.selected = true;
      app.executeMenuCommand("expandStyle");               // 부풀리기를 먼저 확장 (한 번에 두면 더하기가 먼저 돌아 붙지 않는다)
      var grown = doc.selection;
      if (!grown || grown.length === 0) throw new Error(P.key + " 부풀리기 실패");
      doc.selection = null;
      for (var gi = 0; gi < grown.length; gi++) grown[gi].selected = true;
      app.executeMenuCommand("group");
      app.executeMenuCommand("Live Pathfinder Add");
      app.executeMenuCommand("expandStyle");
      var sel = doc.selection;
      if (!sel || sel.length === 0) throw new Error(P.key + " 윤곽 합치기 실패");
      var paths = [];
      _leafPaths(sel[0], paths);
      var best = null, ba = -1, pieces = 0;
      for (var q = 0; q < paths.length; q++) {
        var a = Math.abs(paths[q].area);
        if (a > 1) pieces++;
        if (a > ba) { ba = a; best = paths[q]; }
      }
      var sil = best.duplicate(L, ElementPlacement.PLACEATEND);
      sel[0].remove();
      doc.selection = null;
      var SG = L.groupItems.add(); SG.name = "XS_" + P.key + "_SIL";
      sil.move(SG, ElementPlacement.PLACEATBEGINNING); sil.name = "SIL";
      sil.filled = true; sil.stroked = false; sil.fillColor = _rgb(0, 0, 0);
      refKeep.move(SG, ElementPlacement.PLACEATEND);
      SG.translate(0, -950);                               // 확인 그림에서 그림 아래에 보이게 (REF 가 같이 움직여 좌표는 그대로)
      // 윤곽이 그림을 거의 다 덮는지 (떨어진 조각이 있으면 칼선이 그 조각을 놓친다)
      var gb = _boundsOf(G, "REF"), sb0 = sil.geometricBounds, sb = [sb0[0], sb0[1] + 950, sb0[2], sb0[3] + 950];
      rep.push(P.key + ": 조각 " + n + " · 합친 윤곽 " + pieces + "조각 중 가장 큰 것 (넓이 " + Math.round(ba) + ")" +
        " · 윤곽 bbox " + _r(sb[0] - P.x) + "," + _r(-sb[1]) + " ~ " + _r(sb[2] - P.x) + "," + _r(-sb[3]) +
        " · 그림 bbox " + _r(gb[0] - P.x) + "," + _r(-gb[1]) + " ~ " + _r(gb[2] - P.x) + "," + _r(-gb[3]));
      if (Math.abs(sb[0] - gb[0]) > 2 || Math.abs(sb[1] - gb[1]) > 2 || Math.abs(sb[2] - gb[2]) > 2 || Math.abs(sb[3] - gb[3]) > 2)
        rep.push("⚠ " + P.key + " 윤곽이 그림 전체를 못 덮어요 — 떨어진 조각이 있어요");
    }
    doc.artboards[0].artboardRect = [0, 0, 1900, -1850];

    var out = (CFG && CFG.out) ? new Folder(CFG.out) : Folder.temp;
    var stage = new Folder(out.fsName + "/xmas_santa_build");
    if (!stage.exists) stage.create();
    var aiF = new File(stage.fsName + "/xmas_santa_art_v1.ai");
    var pngF = new File(stage.fsName + "/ALL.png");
    var png = new ExportOptionsPNG24();
    png.horizontalScale = png.verticalScale = 50; png.transparency = false; png.antiAliasing = true; png.artBoardClipping = true;
    doc.exportFile(pngF, ExportType.PNG24, png);
    var so = new IllustratorSaveOptions();
    so.compatibility = Compatibility.ILLUSTRATOR24; so.pdfCompatible = true;
    doc.saveAs(aiF, so);

    var install = !CFG && confirm("templates 에 xmas_santa_art_v1.ai 를 덮어쓸까요?\n\n" + rep.join("\n"));
    if (install) {
      aiF.copy(TEMPLATES + "/xmas_santa_art_v1.ai");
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
  if (CFG) { CFG.report = rep.join("\n"); $.global.__EVERSTORY_XMAS_SANTA_RESULT__ = CFG.report; }
  else alert(rep.join("\n"));


  // ── 도구 ────────────────────────────────────────────────
  function _docNamed(name) {
    for (var i = app.documents.length - 1; i >= 0; i--) {
      try { if (app.documents[i].name === name) return app.documents[i]; } catch (e) {}
    }
    return null;
  }
  // 그룹을 풀어 패스·컴파운드만 (컴파운드는 통째로)
  function _leafItems(item, out) {
    if (item.typename === "GroupItem") { for (var k = 0; k < item.pageItems.length; k++) _leafItems(item.pageItems[k], out); }
    else if (item.typename === "PathItem" || item.typename === "CompoundPathItem") out.push(item);
  }
  function _leafPaths(item, out) {
    if (item.typename === "PathItem") out.push(item);
    else if (item.typename === "CompoundPathItem") { for (var j = 0; j < item.pathItems.length; j++) out.push(item.pathItems[j]); }
    else if (item.typename === "GroupItem") { for (var k = 0; k < item.pageItems.length; k++) _leafPaths(item.pageItems[k], out); }
  }
  // REF 를 뺀 그림 bbox
  function _boundsOf(G, skip) {
    var b = null;
    for (var i = 0; i < G.pageItems.length; i++) {
      var it = G.pageItems[i];
      if (it.name === skip) continue;
      var g = it.geometricBounds;
      if (!b) b = [g[0], g[1], g[2], g[3]];
      else { b[0] = Math.min(b[0], g[0]); b[1] = Math.max(b[1], g[1]); b[2] = Math.max(b[2], g[2]); b[3] = Math.min(b[3], g[3]); }
    }
    return b;
  }
  function _noStroke(item) {
    if (item.typename === "GroupItem") { for (var i = 0; i < item.pageItems.length; i++) _noStroke(item.pageItems[i]); return; }
    if (item.typename === "CompoundPathItem") { for (var j = 0; j < item.pathItems.length; j++) _noStroke(item.pathItems[j]); return; }
    if (item.typename === "PathItem" && item.stroked && item.name !== "REF") throw new Error("선이 남은 패스가 있습니다");
  }
  function _rgb(r, g, b) { var o = new RGBColor(); o.red = r; o.green = g; o.blue = b; return o; }
  function _r(v) { return String(Math.round(v * 10) / 10); }
})();
