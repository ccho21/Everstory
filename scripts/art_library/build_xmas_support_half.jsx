// ═══════════════════════════════════════════════════════════════
//  Everstory 크리스마스 곁들임 시트 (반 장 × 2) — templates/xmas_support_half_v1.ai 만들기 (2026-11-26)
//
//  무엇: 2″·1.5″ 사진 스티커 주문에 곁들여 주는 사진 없는 스티커 시트. A5 한 장에 같은 디자인이 두 번 들어가고
//        (아래쪽은 180° 돌려서), A5 가운데(위에서 105mm)를 가로로 자르면 똑같은 148×105mm 반 장 두 개가 된다.
//        템플릿의 머리·바닥 띠는 그대로 쓰지 않는다 — 두 조각이 같아야 해서 (2026-11-26 사용자 "띠 없애기").
//        대신 조각마다 바깥쪽 빈 띠 17.5mm 에 브랜드 띠(로고 · 감사 문구 · QR)를 넣는다 — 아래 조각은 180° 사본 (2026-11-28 사용자 "위아래로 우리 비즈니스").
//        템플릿 본문은 A5 가운데보다 2.2mm 아래에 있어서(머리 20 · 바닥 15mm), 그림을 그만큼 올려 A5 가운데에 맞춘다.
//        반 장 하나 = 한 줄 글자 Merry Christmas + 큰 아이콘 7 + 작은 아이콘 7 = 15장.
//
//  입력: assets/xmas_support/xmas_support_half_v1.svg — 반 장 그림을 실제 치수로 놓은 SVG (142 × 87.5mm, 1 단위 = 1pt).
//        맨 위 요소 = REF(반 장 전체 사각, 자리 맞춤용) + S01 … S15(스티커마다 그룹 하나, 자리·크기·기울기 확정).
//        SVG 는 scripts/art_library/xmas_support/build_svg.py 가 만든다 (자리표 layout_v1.json · 아이콘 icons.json). 설명 = scripts/art_library/README.md.
//
//  하는 일:
//   1. SVG 를 열어 S 그룹과 REF 를 template_cutout_v2.ait 새 문서로 복제하고, REF 왼쪽 위 = 본문(info > body) 왼쪽 위로 옮긴 뒤
//      A5 가운데에 맞게 올린다. info 의 header · footer 에서 로고 · 감사 문구 · QR 만 brand_A 그룹으로 꺼내고 나머지는 지운다 (body · border · Regmark 는 그대로).
//   2. 스티커마다 칼선 = 그림을 합친 윤곽을 (BORDER + 메움) 키웠다 메움만큼 줄인 가장 큰 바깥선 (Everstory_icon_stickers.jsx 와 같은 방식 —
//      글자 사이·가는 다리 사이 틈을 메운다). 흰 판 = 칼선 모양, 그림 아래.
//   3. 아래 반 장 = 위 반 장을 A5 가운데 기준 180° 돌린 사본 (자른 두 조각이 같아진다).
//   4. 레이어 위→아래 = KissCut → info → PrintData (고정 컨벤션). 미리보기 PNG + 저장.
//
//  사용: File → Scripts → Other Script → 이 파일 (확인 창에서 "예"를 눌러야 templates 에 덮어쓴다).
//        테스트 훅 $.global.__EVERSTORY_XMAS_SUPPORT_BUILD__ = { src: "<svg>", out: "<폴더>", cutsOut: "<json>" } → 그 폴더에만 쓰고 요약을 cfg.report 에.
//        cutsOut 을 주면 칼선 좌표(A5 테두리 왼쪽 위 기준 mm)를 그 파일에 쓴다 — 간격·가장자리 검증용.
//  함정: app.open 이 돌려준 핸들을 믿지 않는다 — 이름으로 다시 찾고, 메뉴 명령 앞에서 활성 문서가 내 문서인지 확인한다
//        (사용자가 저장 안 한 문서를 열어 둔 채 쓴다). 다른 문서로는 레이어에만 복제된다.
// ═══════════════════════════════════════════════════════════════

// #target illustrator

(function () {
  var CFG = $.global.__EVERSTORY_XMAS_SUPPORT_BUILD__ || null;
  $.global.__EVERSTORY_XMAS_SUPPORT_BUILD__ = undefined;
  var SCRIPT_DIR = (new File($.fileName)).parent;          // scripts/art_library
  var REPO = SCRIPT_DIR.parent.parent;                     // 포토샵누끼
  var SRC = (CFG && CFG.src) ? CFG.src : REPO.fsName + "/assets/xmas_support/xmas_support_half_v1.svg";
  var OUT_DIR = (CFG && CFG.out) ? CFG.out : REPO.fsName + "/templates";
  var TEMPLATE = REPO.fsName + "/templates/template_cutout_v2.ait";
  var OUT_NAME = (CFG && CFG.name) ? String(CFG.name) : "xmas_support_half_v1";   // 시험 때는 다른 이름으로 (같은 이름 문서가 열려 있을 수 있다)

  var MM = 2.834645;
  var BORDER_MM = 1.5;                  // 그림 바깥 흰 테두리
  var CLOSE_STEPS_MM = [1, 2, 3, 4];    // 조각이 칼선 하나에 다 들어갈 때까지 메움 양을 늘린다

  var prevUIL = app.userInteractionLevel;
  var report = "";
  var doc = null, svg = null, svgName = "";
  try {
    if (!CFG && !confirm("templates/" + OUT_NAME + ".ai 를 다시 만들까요? (있으면 덮어씁니다)")) return;
    app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
    var srcF = new File(SRC), tplF = new File(TEMPLATE);
    if (!srcF.exists) throw new Error("SVG 가 없습니다: " + SRC);
    if (!tplF.exists) throw new Error("templates/template_cutout_v2.ait 가 없습니다");

    // ① SVG 열기 — 이름으로 다시 찾는다
    var before = _docNames();
    svgName = decodeURI(srcF.name);
    if (_has(before, svgName)) throw new Error("같은 이름 문서가 이미 열려 있습니다: " + svgName);
    app.open(srcF);
    svg = _docNamed(svgName);
    if (!svg) throw new Error("SVG 를 열었는데 문서를 못 찾았습니다");
    var found = {}, ref = null;
    _gather(svg, found);
    ref = found.REF;
    if (!ref) throw new Error("SVG 에 REF 가 없습니다");
    var ids = [];
    for (var key in found) if (found.hasOwnProperty(key) && /^S\d\d$/.test(key)) ids.push(key);
    ids.sort();
    if (!ids.length) throw new Error("SVG 에 S01… 그룹이 없습니다");

    // ② 템플릿 새 문서 — 새로 생긴 문서를 이름으로 찾는다
    var before2 = _docNames();
    app.open(tplF);
    doc = _newDoc(before2);
    if (!doc) throw new Error("템플릿 문서를 못 찾았습니다");
    var body = _findInfo(doc, "body");
    var bb = body.geometricBounds;                           // [L, T, R, B] y 위
    var sb = _sheetBorder(doc).geometricBounds;              // A5 테두리 (info > border, 148 × 210mm)
    var sheetW = (sb[2] - sb[0]) / MM, sheetH = (sb[1] - sb[3]) / MM;
    // 템플릿 머리·바닥 띠는 그대로 못 쓴다 — 자른 두 조각이 같아야 해서 (2026-11-26 사용자 "띠 없애기").
    // 대신 조각마다 바깥쪽 빈 띠(그림 위 17.5mm)에 브랜드 띠를 넣는다 (2026-11-28 사용자 "위아래로 우리 비즈니스") —
    // 템플릿에서 로고(header_left) · 감사 문구(footer column_1) · QR(footer qr)만 꺼내 한 줄로 놓고, 아래 조각엔 180° 사본.
    var artTop = bb[1] + ((sb[1] + sb[3]) / 2 - (bb[1] + bb[3]) / 2);      // 그림(REF) 위쪽 = 본문 위 + 올린 양
    var bandH = sb[1] - artTop;
    var brand = _brandBand(doc, sb, bandH);
    _removeInfoGroup(doc, "header"); _removeInfoGroup(doc, "footer");
    var printLayer = doc.layers.add(); printLayer.name = "PrintData";
    var kissLayer = doc.layers.add(); kissLayer.name = "KissCut";
    var work = doc.layers.add(); work.name = "_work";
    var cutColor = _cutContour(doc);

    // ③ 복제 → REF 왼쪽 위를 본문 왼쪽 위로
    var refDup = ref.duplicate(work, ElementPlacement.PLACEATEND);
    var rb = refDup.geometricBounds;
    // 본문 가운데(시트 위에서 155.7mm)가 아니라 A5 가운데(105mm)에서 자르게 — 그림을 그 차이만큼 올린다 (템플릿 머리 줄을 지워서 본문 위로 조금 나가도 된다 — 브랜드 띠 내용은 위에서 14.4mm 까지, 스티커는 18.3mm 부터)
    var lift = (sb[1] + sb[3]) / 2 - (bb[1] + bb[3]) / 2;
    var dx = bb[0] - rb[0], dy = bb[1] - rb[1] + lift;
    var halfH = (rb[1] - rb[3]) / MM, halfW = (rb[2] - rb[0]) / MM;
    refDup.remove();
    var arts = [];
    for (var i = 0; i < ids.length; i++) {
      var d = found[ids[i]].duplicate(work, ElementPlacement.PLACEATEND);   // 다른 문서 → 레이어로만
      d.translate(dx, dy);
      d.name = ids[i];
      arts.push(d);
    }
    _closeMine(svg, svgName); svg = null;

    // ④ 스티커마다 흰 판 + 칼선, 그리고 180° 사본
    var bcx = (sb[0] + sb[2]) / 2, bcy = (sb[1] + sb[3]) / 2;   // A5 가운데 = 자르는 선
    var warn = [], cuts = [];
    var brand2 = brand.duplicate(brand.parent, ElementPlacement.PLACEATEND); brand2.name = "brand_B";
    _turn(brand2, bcx, bcy);
    var brb = brand.geometricBounds;
    for (var a = 0; a < arts.length; a++) {
      var res = _cutFor(doc, work, arts[a]);
      if (res.pieces > 1) warn.push(ids[a] + " 칼선 밖 조각 " + (res.pieces - 1) + "개");
      var plate = res.outer.duplicate(work, ElementPlacement.PLACEATEND);
      _fill(plate, "FFFFFF"); plate.name = "white_plate";
      var pack = work.groupItems.add(); pack.name = ids[a] + "_A";
      arts[a].move(pack, ElementPlacement.PLACEATBEGINNING);
      plate.move(pack, ElementPlacement.PLACEATEND);                         // 판이 그림 아래
      var cut = res.outer; cut.name = "cut_" + ids[a] + "_A";
      _strokeCut(cut, cutColor);
      pack.move(printLayer, ElementPlacement.PLACEATEND);
      cut.move(kissLayer, ElementPlacement.PLACEATEND);
      var pack2 = pack.duplicate(printLayer, ElementPlacement.PLACEATEND); pack2.name = ids[a] + "_B";
      var cut2 = cut.duplicate(kissLayer, ElementPlacement.PLACEATEND); cut2.name = "cut_" + ids[a] + "_B";
      _turn(pack2, bcx, bcy); _turn(cut2, bcx, bcy);
      cuts.push({ id: ids[a] + "_A", item: cut }); cuts.push({ id: ids[a] + "_B", item: cut2 });
    }
    work.remove();
    try { kissLayer.move(doc, ElementPlacement.PLACEATBEGINNING); } catch (eK) {}
    try { printLayer.move(doc, ElementPlacement.PLACEATEND); } catch (eP) {}
    doc.selection = null;

    // ⑤ 검증용 칼선 좌표 (A5 테두리 왼쪽 위 기준 mm, y 아래) + 미리보기 + 저장
    var outDir = new Folder(OUT_DIR);
    if (!outDir.exists) outDir.create();
    var js = [], outside = 0;
    for (var c = 0; c < cuts.length; c++) {
      var it = cuts[c].item, pts = [], pp = it.pathPoints, gb = it.geometricBounds;
      for (var p = 0; p < pp.length; p++) {
        pts.push("[" + _n((pp[p].anchor[0] - sb[0]) / MM) + "," + _n((sb[1] - pp[p].anchor[1]) / MM) + "," +
          _n((pp[p].leftDirection[0] - sb[0]) / MM) + "," + _n((sb[1] - pp[p].leftDirection[1]) / MM) + "," +
          _n((pp[p].rightDirection[0] - sb[0]) / MM) + "," + _n((sb[1] - pp[p].rightDirection[1]) / MM) + "]");
      }
      // 좌우는 본문 폭 안, 위아래는 A5 안 (등록 마크는 A5 바깥이라 닿지 않는다)
      if (gb[0] < bb[0] - 0.01 || gb[2] > bb[2] + 0.01 || gb[1] > sb[1] + 0.01 || gb[3] < sb[3] - 0.01) outside++;
      js.push('{"id":"' + cuts[c].id + '","closed":' + (it.closed ? "true" : "false") + ',"w":' + _n((gb[2] - gb[0]) / MM) + ',"h":' + _n((gb[1] - gb[3]) / MM) + ',"pts":[' + pts.join(",") + "]}");
    }
    if (CFG && CFG.cutsOut) {                               // 시험 때만 — 간격·가장자리 검증용
      var jf = new File(CFG.cutsOut);
      jf.encoding = "UTF-8"; jf.open("w");
      jf.write('{"bodyW":' + _n(sheetW) + ',"bodyH":' + _n(sheetH) + ',"halfW":' + _n(halfW) + ',"halfH":' + _n(halfH) + ',"cuts":[' + js.join(",") + "]}");   // bodyW·H = A5 (검증 도구가 읽는 이름)
      jf.close();
    }

    // 미리보기를 먼저 내보낸다 — 저장 뒤에 내보내면 문서가 다시 "저장 안 됨" 이 된다
    var png = new ExportOptionsPNG24();
    png.artBoardClipping = true; png.transparency = false; png.antiAliasing = true;
    png.horizontalScale = 200; png.verticalScale = 200;
    _own(doc);
    doc.exportFile(new File(outDir.fsName + "/" + OUT_NAME + "_preview.png"), ExportType.PNG24, png);
    _own(doc);
    var outFile = new File(outDir.fsName + "/" + OUT_NAME + ".ai");
    var opts = new IllustratorSaveOptions();
    opts.compatibility = Compatibility.ILLUSTRATOR24;
    opts.pdfCompatible = true;
    doc.saveAs(outFile, opts);

    report = "완료: 크리스마스 곁들임 시트 (반 장 × 2)\n\n반 장 하나 " + ids.length + "장 → 시트 " + cuts.length + "장\n" +
      "A5 " + sheetW.toFixed(1) + " × " + sheetH.toFixed(1) + "mm · 자르는 선 = 위에서 " + (sheetH / 2).toFixed(1) + "mm · 그림을 " + (lift / MM).toFixed(2) + "mm 올림\n" +
      "흰 테두리 " + BORDER_MM + "mm · 자리 밖 칼선 " + outside + "개\n" +
      "브랜드 띠 " + (bandH / MM).toFixed(1) + "mm (조각마다 바깥쪽) · 내용 위에서 " + ((sb[1] - brb[1]) / MM).toFixed(1) + "–" + ((sb[1] - brb[3]) / MM).toFixed(1) + "mm · 좌우 " + ((brb[0] - sb[0]) / MM).toFixed(1) + "–" + ((brb[2] - sb[0]) / MM).toFixed(1) + "mm\n" +
      (warn.length ? "⚠ " + warn.join(" · ") + "\n" : "") +
      "저장: " + outFile.fsName;
  } catch (e) {
    report = "크리스마스 곁들임 시트를 못 만들었어요: " + (e && e.message ? e.message : e) + (e && e.line ? "  (line " + e.line + ")" : "");
    try { if (svg) _closeMine(svg, svgName); } catch (eS) {}
  }
  app.userInteractionLevel = prevUIL;
  if (CFG) CFG.report = report;
  else if (report) alert(report);

  // ── 칼선 하나 — 합친 윤곽 → (BORDER + 메움) 키움 → 메움 줄임 → 가장 큰 바깥선 ──
  function _cutFor(doc, layer, grp) {
    var sil = grp.duplicate(layer, ElementPlacement.PLACEATEND);
    _fillDeep(sil);
    var uni = _pathfinder(doc, [sil], "Live Pathfinder Add");
    var shrunk = null, pieces = 0;
    for (var st = 0; st < CLOSE_STEPS_MM.length; st++) {
      if (shrunk) shrunk.remove();
      var cm = CLOSE_STEPS_MM[st];
      // Offset 은 조각마다 따로 키운다 → 겹친 것을 합친 뒤 줄이고, 줄인 것도 다시 합친다
      var big = _pathfinder(doc, [_offsetFx(doc, uni, (BORDER_MM + cm) * MM)], "Live Pathfinder Add");
      shrunk = _pathfinder(doc, [_offsetFx(doc, big, -cm * MM)], "Live Pathfinder Add");
      big.remove();
      pieces = _outerCount(shrunk);
      if (pieces <= 1) break;
    }
    uni.remove();
    var outer = _largestPath(shrunk, layer);
    shrunk.remove();
    return { outer: outer, pieces: pieces };
  }
  // (cx, cy) 기준 180° — 제자리에서 돌린 뒤 가운데 맞은편으로 옮긴다
  function _turn(item, cx, cy) {
    var b = item.geometricBounds, ix = (b[0] + b[2]) / 2, iy = (b[1] + b[3]) / 2;
    item.rotate(180, true, true, true, true, Transformation.CENTER);
    var b2 = item.geometricBounds, jx = (b2[0] + b2[2]) / 2, jy = (b2[1] + b2[3]) / 2;
    item.translate((2 * cx - ix) - jx, (2 * cy - iy) - jy);
  }

  // ── 문서 다루기 (사용자 문서를 건드리지 않는다) ────────────────
  function _docNames() { var a = []; for (var i = 0; i < app.documents.length; i++) a.push(decodeURI(app.documents[i].name)); return a; }
  function _has(arr, v) { for (var i = 0; i < arr.length; i++) if (arr[i] === v) return true; return false; }
  function _docNamed(name) { for (var i = 0; i < app.documents.length; i++) if (decodeURI(app.documents[i].name) === name) return app.documents[i]; return null; }
  function _newDoc(beforeNames) {
    for (var i = 0; i < app.documents.length; i++) {
      var n = decodeURI(app.documents[i].name);
      if (!_has(beforeNames, n)) return app.documents[i];
    }
    return null;
  }
  function _closeMine(d, name) { if (d && decodeURI(d.name) === name) d.close(SaveOptions.DONOTSAVECHANGES); }
  // 메뉴 명령·저장 앞에서: 활성 문서가 내 문서가 아니면 바꾸고, 그래도 아니면 멈춘다
  function _own(d) {
    if (decodeURI(app.activeDocument.name) !== decodeURI(d.name)) app.activeDocument = d;
    if (decodeURI(app.activeDocument.name) !== decodeURI(d.name)) throw new Error("활성 문서가 내 문서가 아닙니다");
  }
  // SVG 문서 안에서 이름 = REF · S01… 인 것을 찾는다 (묶음 안에 들어 있어도)
  function _gather(c, out) {
    var i;
    if (c.pageItems) for (i = 0; i < c.pageItems.length; i++) {
      var it = c.pageItems[i], nm = it.name;
      if (nm === "REF" || /^S\d\d$/.test(nm)) { if (!out[nm]) out[nm] = it; }
      else if (it.typename === "GroupItem") _gather(it, out);
    }
    if (c.layers) for (i = 0; i < c.layers.length; i++) _gather(c.layers[i], out);
  }
  function _n(v) { return (Math.round(v * 1000) / 1000).toString(); }

  // ── 패스 도구 (Everstory_icon_stickers.jsx 그대로 + 활성 문서 확인) ──
  function _offsetFx(doc, item, ofs) {
    _own(doc);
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
  function _pathfinder(doc, items, cmd) {
    _own(doc);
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
  function _paths(item) {
    var paths = [], stack = [item];
    while (stack.length) {
      var it = stack.pop();
      if (it.typename === "PathItem") paths.push(it);
      else if (it.typename === "CompoundPathItem") { for (var j = 0; j < it.pathItems.length; j++) paths.push(it.pathItems[j]); }
      else if (it.typename === "GroupItem") { for (var k = 0; k < it.pageItems.length; k++) stack.push(it.pageItems[k]); }
    }
    return paths;
  }
  function _largestPath(item, layer) {
    var paths = _paths(item), best = null, ba = -1;
    for (var i = 0; i < paths.length; i++) { var a = Math.abs(paths[i].area); if (a > ba) { ba = a; best = paths[i]; } }
    if (!best) throw new Error("칼선 윤곽을 못 찾았어요");
    return best.duplicate(layer, ElementPlacement.PLACEATEND);
  }
  // 서로 안에 들어있지 않은 바깥 패스 수 (1 이면 칼선 하나로 다 감싼다)
  function _outerCount(item) {
    var paths = _paths(item), n = 0;
    for (var i = 0; i < paths.length; i++) {
      var b = paths[i].geometricBounds, inside = false;
      for (var j = 0; j < paths.length && !inside; j++) {
        if (i === j) continue;
        var c = paths[j].geometricBounds;
        if (c[0] <= b[0] && c[2] >= b[2] && c[1] >= b[1] && c[3] <= b[3] && Math.abs(paths[j].area) > Math.abs(paths[i].area)) inside = true;
      }
      if (!inside && Math.abs(paths[i].area) > 1) n++;
    }
    return n;
  }
  function _fillDeep(item) {
    var p = _paths(item);
    for (var i = 0; i < p.length; i++) { try { p[i].stroked = false; p[i].filled = true; p[i].fillColor = _rgb("000000"); } catch (e) {} }
  }
  function _fill(item, hex) { item.stroked = false; item.filled = true; item.fillColor = _rgb(hex); return item; }
  function _strokeCut(item, sc) { item.filled = false; item.stroked = true; item.strokeColor = sc; item.strokeWidth = 0.25; }
  function _rgb(hex) {
    var c = new RGBColor();
    c.red = parseInt(hex.substring(0, 2), 16); c.green = parseInt(hex.substring(2, 4), 16); c.blue = parseInt(hex.substring(4, 6), 16);
    return c;
  }
  function _cutContour(doc) {
    var spot;
    try { spot = doc.spots.getByName("CutContour"); }
    catch (e) {
      spot = doc.spots.add(); spot.name = "CutContour"; spot.colorType = ColorModel.SPOT;
      var cm = new CMYKColor(); cm.cyan = 0; cm.magenta = 100; cm.yellow = 0; cm.black = 0; spot.color = cm;
    }
    var sc = new SpotColor(); sc.spot = spot; sc.tint = 100;
    return sc;
  }
  // info 레이어 바로 아래의 A5 테두리 — 이름이 border 인 것 중 가장 큰 패스 (바닥 칸마다 같은 이름이 있다)
  function _sheetBorder(doc) {
    var info = _infoLayer(doc), best = null, ba = 0;
    for (var i = 0; i < info.pageItems.length; i++) {
      var it = info.pageItems[i];
      if (it.typename !== "PathItem" || it.name !== "border") continue;
      var b = it.geometricBounds, a = (b[2] - b[0]) * (b[1] - b[3]);
      if (a > ba) { ba = a; best = it; }
    }
    if (!best) throw new Error("info 안에 A5 테두리(border)가 없어요");
    return best;
  }
  // 브랜드 띠 — 템플릿의 로고 · 감사 문구 · QR 을 info 의 새 그룹 brand_A 로 옮겨 띠 가운데 높이에 한 줄로 놓는다.
  // 로고 = 원래 왼쪽 자리 · QR = 원래 오른쪽 자리 · 감사 문구 = 둘 사이 가운데. (header · footer 를 지우기 전에 부른다)
  function _brandBand(doc, sb, bandH) {
    var info = _infoLayer(doc);
    var logo = _findInfo(doc, "header_left"), qr = _findInfo(doc, "qr"), col = _findInfo(doc, "column_1");
    var thanks = null;
    for (var i = 0; i < col.pageItems.length; i++) {
      var it = col.pageItems[i];
      if (it.parent === col && it.typename === "GroupItem") { thanks = it; break; }
    }
    if (!thanks) throw new Error("footer column_1 안에 감사 문구 그룹이 없어요");
    var g = info.groupItems.add(); g.name = "brand_A";
    logo.move(g, ElementPlacement.PLACEATEND);
    thanks.move(g, ElementPlacement.PLACEATEND);
    qr.move(g, ElementPlacement.PLACEATEND);
    var cy = sb[1] - bandH / 2, parts = [logo, thanks, qr];
    for (var p = 0; p < parts.length; p++) {
      var b = parts[p].geometricBounds;
      parts[p].translate(0, cy - (b[1] + b[3]) / 2);
    }
    var lb = logo.geometricBounds, qb = qr.geometricBounds, tb = thanks.geometricBounds;
    thanks.translate((lb[2] + qb[0]) / 2 - (tb[0] + tb[2]) / 2, 0);
    return g;
  }
  // info 레이어 바로 아래의 그룹 하나를 지운다 (header · footer)
  function _removeInfoGroup(doc, name) {
    var info = _infoLayer(doc);
    for (var i = info.groupItems.length - 1; i >= 0; i--) {
      var g = info.groupItems[i];
      if (g.name === name && g.parent === info) { g.remove(); return; }
    }
    throw new Error("info 안에 " + name + " 그룹이 없어요");
  }
  function _infoLayer(doc) {
    for (var i = 0; i < doc.layers.length; i++) if (doc.layers[i].name.toLowerCase() === "info") return doc.layers[i];
    throw new Error("템플릿에 info 레이어가 없어요");
  }
  function _findInfo(doc, name) {
    var info = null;
    for (var i = 0; i < doc.layers.length; i++) if (doc.layers[i].name.toLowerCase() === "info") info = doc.layers[i];
    if (!info) throw new Error("템플릿에 info 레이어가 없어요");
    var hit = _deep(info, name);
    if (!hit) throw new Error("info 안에 " + name + " 가 없어요");
    return hit;
  }
  function _deep(c, name) {
    var i;
    if (c.pageItems) for (i = 0; i < c.pageItems.length; i++) {
      var it = c.pageItems[i];
      if (it.name === name) return it;
      if (it.typename === "GroupItem") { var g = _deep(it, name); if (g) return g; }
    }
    if (c.layers) for (i = 0; i < c.layers.length; i++) { var s = _deep(c.layers[i], name); if (s) return s; }
    return null;
  }
})();
