// ═══════════════════════════════════════════════════════════════
//  Everstory 크리스마스 7~9 큰 글자 MERRY CHRISTMAS — templates/xmas_typo_art_v1.ai 만들기 (2026-11-05)
//
//  입력: assets/xmas_typo/christmas_template_trio.svg — 사용자가 준 SVG (참고 4장 중 1~3번의 글자만, 1254px 캔버스 4분할:
//        왼쪽 위 = 1번 빨강 글자 · 오른쪽 위 = 2번 빨강 상자 · 왼쪽 아래 = 3번 외곽선. 검정/흰색 채움, Image Trace 결과).
//        사용자: "폰트 찾기가 힘들면 이 svg 파일 그대로 사용하는것도 방법이야" → 서체 대신 이 글자를 그대로 쓴다.
//
//  조각 나누기 (SVG 를 Illustrator 로 연 실측 — 2026-11-05):
//   · 높이 70 미만 조각 = 글자 속 구멍(카운터)을 칠한 것 → 버린다. 글자 쪽이 이미 구멍 뚫린 컴파운드라 필요 없다.
//     단 3번의 작은 검정 = R·A 구멍 둘레 고리 → 외곽선(_LINE)으로 남긴다 (구멍 속 흰 칠만 버려 사진이 비친다).
//   · 캔버스를 다 덮는 흰 바탕 · 2번 바깥 검정 띠(사분면 전체) · 2번 안쪽 검정 판 → 버린다 (카드 색은 시트가 칠한다).
//   · 1번 = 검정 조각 = 글자 · 2번 = 흰 조각 = 글자, 사분면 거의 전체인 흰 컴파운드 = 얇은 안쪽 테두리(FRAME) ·
//     3번 = 검정 = 외곽선 고리(_LINE) · 흰색 = 글자 속(_FILL).
//   · 단어 = 사분면 안 세로 위치 (위쪽 = MERRY · 아래쪽 = CHRISTMAS).
//
//  결과:
//   · templates/xmas_typo_art_v1.ai — 그룹 XT_BIGTYPE · XT_REDBOX · XT_OUTLINE. 각 그룹 안 (위→아래)
//     CHRISTMAS · MERRY · (FRAME) · CARD(칠 없는 정사각 기준 — 1000 단위). 3번은 CHRISTMAS·MERRY 안에 *_LINE · *_FILL.
//     좌표 = 카드 왼쪽 위 (그룹마다 가로로 1200씩 떨어져 있다), y 아래 = 문서 −y. 선 없음.
//     카드 = 사분면 가운데에 놓은 625 정사각 (사분면이 629.4 × 624.6 · 624.6 × 625 · 629.4 × 629 로 조금씩 달라서).
//   · templates/art_preview/xmas_typo_v1/SHAPES.json — 주문 보드 미리보기: 디자인 → 조각 → [{d, role}] (카드 1000 단위, y 아래).
//     role = ink · fill (Everstory_xmas.jsx TYPO_* 표의 색). 컴파운드 하나 = d 하나 (evenodd 로 그린다).
//
//  사용: File → Scripts → Other Script → 이 파일 (확인 창에서 "예"를 눌러야 templates 에 덮어쓴다).
//        테스트 훅 $.global.__EVERSTORY_XMAS_TYPO_BUILD__ = { out: "<폴더>" } → 그 폴더에만 쓰고 결과 요약을 cfg.report 에.
//  함정: SVG 를 여는 데 수십 초 걸린다 — app.open 이 돌려준 문서 핸들이 바로는 "no longer open" 일 수 있어서
//        이름으로 다시 찾는다. 다른 문서로는 레이어에만 복제된다 (그룹 안으로 바로 넣으면 MRAP) → 레이어로 복제 후 옮긴다.
// ═══════════════════════════════════════════════════════════════

// #target illustrator

(function () {
  var CFG = $.global.__EVERSTORY_XMAS_TYPO_BUILD__ || null;
  $.global.__EVERSTORY_XMAS_TYPO_BUILD__ = undefined;
  var SCRIPT_DIR = (new File($.fileName)).parent;          // scripts/art_library
  var REPO = SCRIPT_DIR.parent.parent;                     // 포토샵누끼
  var SRC = REPO.fsName + "/assets/xmas_typo/christmas_template_trio.svg";
  var TEMPLATES = REPO.fsName + "/templates";

  var HALF = 627;                                          // 사분면 경계 (1254 / 2)
  var CARD = 625, UNIT = 1000, GAP = 1200;                 // SVG 카드 한 변 · 그림 카드 한 변 · 그룹 사이
  var COUNTER_H = 70;                                      // 이보다 낮은 조각 = 카운터 칠 (버린다)
  // 디자인 — 사분면(x0·y0 = SVG 왼쪽 위, w·h) · 칠 색으로 글자를 고른다
  var DESIGNS = [
    { key: "BIGTYPE", qx: 0,     qy: 0,   qw: 629.4, qh: 624.6 },
    { key: "REDBOX",  qx: 629.4, qy: 0,   qw: 624.6, qh: 625 },
    { key: "OUTLINE", qx: 0,     qy: 625, qw: 629.4, qh: 629 }
  ];
  // 미리보기·.ai 를 읽기 쉽게 칠하는 색 (시트는 Everstory_xmas.jsx TYPO_COLORS 로 다시 칠한다)
  var INK = [0xA7, 0x17, 0x0F], FILL = [0xFE, 0xF2, 0xE6];

  var prevUIL = app.userInteractionLevel;
  app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
  var doc = null, svg = null, rep = [];
  try {
    var srcF = new File(SRC);
    if (!srcF.exists) throw new Error("assets/xmas_typo/christmas_template_trio.svg 가 없습니다");
    app.open(srcF);
    svg = _docNamed(srcF.name);
    if (!svg) throw new Error("SVG 를 열었는데 문서를 못 찾았습니다");
    var ab = svg.artboards[0].artboardRect;                // [L, T, R, B] y 위
    var items = [];
    _gather(svg.layers[0], items);

    // ① 조각 나누기 — 디자인 · 단어 · 역할
    var picks = {};                                        // key → [{item, part}]
    var dropped = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i], b = it.geometricBounds;
      var l = b[0] - ab[0], t = ab[1] - b[1], r = b[2] - ab[0], bt = ab[1] - b[3];   // SVG 좌표 (y 아래)
      var w = r - l, h = bt - t, black = _isBlack(it);
      var cx = (l + r) / 2, cy = (t + bt) / 2;
      var key = (cx < HALF) ? (cy < HALF ? "BIGTYPE" : "OUTLINE") : "REDBOX";
      // 바탕 · 카운터 칠은 버린다 — 단 3번의 작은 검정 = R·A 구멍 둘레 고리 (외곽선의 일부라 남긴다)
      if (w > 1000 || h > 1000 || (h < COUNTER_H && !(key === "OUTLINE" && black))) { dropped++; continue; }
      var D = _design(key);
      var word = ((cy - D.qy) < D.qh * 0.55) ? "MERRY" : "CHRISTMAS";
      var part = null;
      if (key === "BIGTYPE") { if (black) part = word; }
      else if (key === "REDBOX") {
        if (!black && w > 500) part = "FRAME";             // 안쪽 얇은 테두리 (사분면 거의 전체)
        else if (!black) part = word;                       // 흰 글자 (검정 띠·판은 버린다)
      } else part = word + (black ? "_LINE" : "_FILL");
      if (!part) { dropped++; continue; }
      if (!picks[key]) picks[key] = [];
      picks[key].push({ item: it, part: part });
    }

    // ② 새 문서로 — 디자인마다 그룹, 카드 정사각을 (ox, 0)~(ox + UNIT, −UNIT) 에
    doc = app.documents.add(DocumentColorSpace.RGB, GAP * 3, GAP);
    var L = doc.layers[0]; L.name = "art";
    var shapes = {};
    for (var d = 0; d < DESIGNS.length; d++) {
      var DS = DESIGNS[d], list = picks[DS.key] || [];
      var cardL = DS.qx + (DS.qw - CARD) / 2, cardT = DS.qy + (DS.qh - CARD) / 2, s = UNIT / CARD, ox = d * GAP;
      var G = L.groupItems.add(); G.name = "XT_" + DS.key;
      // 조각 그룹 — 위→아래 CHRISTMAS · MERRY · (FRAME). 3번은 단어 안에 *_FILL(속, 위) · *_LINE(고리, 아래) — 서로 안 겹친다
      var parts = {}, words = ["CHRISTMAS", "MERRY"];
      for (var o = 0; o < words.length; o++) {
        var wg = G.groupItems.add(); wg.name = words[o]; wg.move(G, ElementPlacement.PLACEATEND);
        if (DS.key === "OUTLINE") {
          var gl = wg.groupItems.add(); gl.name = words[o] + "_LINE";
          var gf = wg.groupItems.add(); gf.name = words[o] + "_FILL";
          gl.move(wg, ElementPlacement.PLACEATEND);
          parts[gl.name] = gl; parts[gf.name] = gf;
        } else parts[words[o]] = wg;
      }
      if (DS.key === "REDBOX") { var fr = G.groupItems.add(); fr.name = "FRAME"; fr.move(G, ElementPlacement.PLACEATEND); parts.FRAME = fr; }
      var cnt = {};
      for (var p = 0; p < list.length; p++) {
        if (!parts[list[p].part]) continue;
        var dup = list[p].item.duplicate(L, ElementPlacement.PLACEATEND);   // 다른 문서 → 레이어로만 (MRAP)
        dup.move(parts[list[p].part], ElementPlacement.PLACEATEND);
        _paint(dup, /_FILL$/.test(list[p].part) ? FILL : INK);
        cnt[list[p].part] = (cnt[list[p].part] || 0) + 1;
      }
      // 기준 사각 (칠 없음) — SVG 문서에서 만들어 글자와 같이 복제한다 (두 문서의 좌표 원점이 달라도 어긋나지 않게)
      var crSrc = svg.layers[0].pathItems.rectangle(ab[1] - cardT, ab[0] + cardL, CARD, CARD);
      var cr = crSrc.duplicate(L, ElementPlacement.PLACEATEND);
      crSrc.remove();
      cr.filled = false; cr.stroked = false; cr.name = "CARD";
      cr.move(G, ElementPlacement.PLACEATEND);
      // 키운 뒤 카드 왼쪽 위 = (ox, 0) 으로 옮긴다
      G.resize(s * 100, s * 100, true, true, true, true, 100, Transformation.TOPLEFT);
      var cb = cr.geometricBounds;
      G.translate(ox - cb[0], 0 - cb[1]);
      var c2 = cr.geometricBounds;
      if (Math.abs(c2[2] - c2[0] - UNIT) > 0.01 || Math.abs(c2[1] - c2[3] - UNIT) > 0.01) throw new Error(DS.key + " 카드 크기가 " + UNIT + " 이 아닙니다");
      _checkNoStroke(G);

      // 미리보기 모양 — 조각 → [{d, role}] (카드 왼쪽 위 기준, y 아래)
      var sh = {};
      for (var pk in parts) {
        if (!parts.hasOwnProperty(pk)) continue;
        var arr = [];
        _collectD(parts[pk], c2[0], -c2[1], arr, /_FILL$/.test(pk) ? "fill" : "ink");
        sh[pk] = arr;
      }
      shapes[DS.key] = sh;
      var line = DS.key + ":";
      for (var ck in cnt) if (cnt.hasOwnProperty(ck)) line += " " + ck + " " + cnt[ck];
      rep.push(line);
    }
    rep.push("버린 조각 " + dropped + " (바탕 · 카운터 칠 · 2번 검정 띠·판)");
    svg.close(SaveOptions.DONOTSAVECHANGES); svg = null;
    app.activeDocument = doc;
    doc.artboards[0].artboardRect = [0, 0, GAP * 3 - (GAP - UNIT), -UNIT];

    // ③ 내보내기
    var out = (CFG && CFG.out) ? new Folder(CFG.out) : Folder.temp;
    var stage = new Folder(out.fsName + "/xmas_typo_build");
    if (!stage.exists) stage.create();
    var aiF = new File(stage.fsName + "/xmas_typo_art_v1.ai");
    var shapesF = new File(stage.fsName + "/SHAPES.json");
    var pngF = new File(stage.fsName + "/ALL.png");
    var png = new ExportOptionsPNG24();
    png.horizontalScale = png.verticalScale = 50; png.transparency = false; png.antiAliasing = true; png.artBoardClipping = true;
    doc.exportFile(pngF, ExportType.PNG24, png);
    _writeText(shapesF, _json(shapes));
    var so = new IllustratorSaveOptions();
    so.compatibility = Compatibility.ILLUSTRATOR24; so.pdfCompatible = true;
    doc.saveAs(aiF, so);

    // ④ 설치 — 훅이면 out 폴더(stage)에만, 아니면 확인 후 templates 에
    var install = !CFG && confirm("templates 에 xmas_typo_art_v1.ai · art_preview/xmas_typo_v1/SHAPES.json 을 덮어쓸까요?\n\n" + rep.join("\n"));
    if (install) {
      var pv = new Folder(TEMPLATES + "/art_preview/xmas_typo_v1");
      if (!pv.exists) pv.create();
      aiF.copy(TEMPLATES + "/xmas_typo_art_v1.ai");
      shapesF.copy(pv.fsName + "/SHAPES.json");
      rep.push("templates 설치 완료");
    } else rep.push("작업 폴더: " + stage.fsName);
  } catch (e) {
    rep.push("실패: " + ((e && e.message) ? e.message : String(e)) + (e && e.line ? " (line " + e.line + ")" : ""));
  } finally {
    if (svg) { try { svg.close(SaveOptions.DONOTSAVECHANGES); } catch (eS) {} }
    if (doc) { try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eC) {} }
    app.userInteractionLevel = prevUIL;
  }
  if (CFG) { CFG.report = rep.join("\n"); $.global.__EVERSTORY_XMAS_TYPO_RESULT__ = CFG.report; }
  else alert(rep.join("\n"));


  // ── 도구 ────────────────────────────────────────────────
  function _design(key) { for (var i = 0; i < DESIGNS.length; i++) if (DESIGNS[i].key === key) return DESIGNS[i]; return null; }
  // 이름으로 문서를 다시 찾는다 (app.open 이 돌려준 핸들은 SVG 를 다 읽기 전이면 무효일 수 있다)
  function _docNamed(name) {
    for (var i = app.documents.length - 1; i >= 0; i--) {
      try { if (app.documents[i].name === name) return app.documents[i]; } catch (e) {}
    }
    return null;
  }
  function _gather(container, out) {
    for (var i = 0; i < container.pageItems.length; i++) {
      var it = container.pageItems[i];
      if (it.typename === "GroupItem") _gather(it, out);
      else if (it.typename === "PathItem" || it.typename === "CompoundPathItem") out.push(it);
    }
  }
  function _isBlack(it) {
    var p = (it.typename === "CompoundPathItem") ? it.pathItems[0] : it;
    var c = p.fillColor;
    if (c.typename === "RGBColor") return (c.red + c.green + c.blue) < 384;
    if (c.typename === "GrayColor") return c.gray > 50;
    if (c.typename === "CMYKColor") return c.black > 50;
    return true;
  }
  function _rgb(c) { var o = new RGBColor(); o.red = c[0]; o.green = c[1]; o.blue = c[2]; return o; }
  function _paint(item, c) {
    if (item.typename === "GroupItem") { for (var i = 0; i < item.pageItems.length; i++) _paint(item.pageItems[i], c); return; }
    if (item.typename === "CompoundPathItem") { for (var j = 0; j < item.pathItems.length; j++) _paint(item.pathItems[j], c); return; }
    if (item.typename === "PathItem") { item.stroked = false; item.filled = true; item.fillColor = _rgb(c); }
  }
  function _checkNoStroke(item) {
    if (item.typename === "GroupItem") { for (var i = 0; i < item.pageItems.length; i++) _checkNoStroke(item.pageItems[i]); return; }
    if (item.typename === "CompoundPathItem") { for (var j = 0; j < item.pathItems.length; j++) _checkNoStroke(item.pathItems[j]); return; }
    if (item.typename === "PathItem" && item.stroked) throw new Error("선이 남은 패스가 있습니다: " + (item.name || "(이름 없음)"));
  }
  // 조각 안 패스·컴파운드 → [{d, role}] — 컴파운드 하나 = d 하나 (구멍은 evenodd 로)
  function _collectD(item, ox, oy, arr, role) {
    if (item.typename === "GroupItem") { for (var i = 0; i < item.pageItems.length; i++) _collectD(item.pageItems[i], ox, oy, arr, role); return; }
    if (item.typename === "CompoundPathItem") {
      var d = "";
      for (var j = 0; j < item.pathItems.length; j++) d += (d ? " " : "") + _pathD(item.pathItems[j], ox, oy);
      arr.push({ d: d, role: role });
      return;
    }
    if (item.typename === "PathItem" && item.filled) arr.push({ d: _pathD(item, ox, oy), role: role });
  }
  // 패스 → SVG d (카드 왼쪽 위 기준, y 아래)
  function _pathD(p, ox, oy) {
    var pts = p.pathPoints, n = pts.length;
    function xy(a) { return _n(a[0] - ox) + " " + _n(-a[1] - oy); }
    var d = "M" + xy(pts[0].anchor);
    for (var i = 1; i <= n; i++) {
      var a = pts[i - 1], b = pts[i % n];
      if (i === n && !p.closed) break;
      d += " C" + xy(a.rightDirection) + " " + xy(b.leftDirection) + " " + xy(b.anchor);
    }
    return d + (p.closed ? " Z" : "");
  }
  function _n(v) { return String(Math.round(v * 10) / 10); }
  function _json(shapes) {
    var s = '{\n  "unit": ' + UNIT;
    for (var k in shapes) {
      if (!shapes.hasOwnProperty(k)) continue;
      s += ',\n  "' + k + '": {';
      var first = true;
      for (var pk in shapes[k]) {
        if (!shapes[k].hasOwnProperty(pk)) continue;
        var a = shapes[k][pk], parts = [];
        for (var i = 0; i < a.length; i++) parts.push('{"role": "' + a[i].role + '", "d": "' + a[i].d + '"}');
        s += (first ? "\n" : ",\n") + '    "' + pk + '": [' + parts.join(", ") + ']';
        first = false;
      }
      s += "\n  }";
    }
    return s + "\n}\n";
  }
  function _writeText(f, s) { f.encoding = "UTF-8"; f.open("w"); f.write(s); f.close(); }
})();
