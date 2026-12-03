// ═══════════════════════════════════════════════════════════════
//  Everstory 아이콘 스티커 시트 — 벡터 그림 묶음 → 1″ 다이컷 스티커 (2026-10-30)
//
//  사용자 2026-10-30: "이걸 우리 템플릿을 이용해서, KissCut 만드는 것처럼 스티커 용도로 — 각각 1인치".
//  원본 = 아이콘 여러 개가 그려진 벡터 .ai (예: shopify_assets/assets/sticker sample-5.ai 의 크리스마스 아이콘).
//
//  하는 일:
//   1. 원본 문서에서 패스가 가장 많은 그룹을 고르고, 서로 떨어진 덩어리(바운딩 박스가 CLUSTER_TOL_PT 안에서 닿는 것끼리)를
//      아이콘 하나로 묶는다 (순록 옆 반짝이·머그 위 하트도 같은 아이콘으로). 위 줄부터 왼쪽→오른쪽 순서.
//   2. 아이콘마다 칼선(스티커) 긴 변 = STICKER_MM 이 되게 줄이고, 흰 테두리 = 합친 윤곽을 (BORDER + 메움) 키웠다 메움만큼 줄인 모양
//      (가까운 조각 사이 틈·좁은 골을 메운다). 칼선 = 그 바깥선.
//   3. template_cutout_v2.ait 본문(info > body) 가운데 COLS × ROWS 칸에 아이콘을 돌아가며 채운다.
//      레이어 위→아래 = KissCut → info → PrintData (고정 컨벤션). PrintData = 흰 판 + 그림.
//
//  사용: 원본 .ai 를 열어 둔 채 File → Scripts → Other Script → 이 파일.
//        결과 = templates/<원본 이름>_icons_1in.ai (있으면 확인 창).
//        테스트 훅 $.global.__EVERSTORY_ICON_STICKERS__ = { src: "<원본 .ai>", out: "<결과 .ai>" } → 창 없이, 요약은 cfg.report.
// ═══════════════════════════════════════════════════════════════

// #target illustrator

(function () {
  "use strict";

  var MM = 2.834645;
  var TEMPLATE_NAME = "template_cutout_v2.ait";

  var STICKER_MM = 25.4;       // 칼선 긴 변 = 1″ (스티커 크기 = 칼선)
  var BORDER_MM = 1.5;         // 그림 바깥 흰 테두리
  var COLS = 5;                // 5 × 25.4 + 4 × 3 = 139mm ≤ 본문 142mm
  var ROWS = 6;                // 6 × 25.4 + 5 × 3 = 167.4mm ≤ 본문 175mm
  var GAP_MM = 3;              // 칸 사이
  var CLUSTER_TOL_PT = 8;      // 원본에서 이만큼 안으로 닿는 조각 = 같은 아이콘
  var SMALL_K = 0.4;           // 이보다 작은 덩어리 = 아이콘이 아니라 옆 아이콘의 장식 (가장 큰 아이콘 긴 변 대비)
  var CLOSE_STEPS_MM = [1, 2, 3, 4];   // 조각이 칼선 하나에 다 들어갈 때까지 메움 양을 늘린다

  var cfg = null;
  try { cfg = $.global.__EVERSTORY_ICON_STICKERS__; } catch (eG) {}
  try { $.global.__EVERSTORY_ICON_STICKERS__ = undefined; } catch (eC) {}

  try {
    var report = build(cfg);
    if (cfg) cfg.report = report;
    else alert(report);
  } catch (e) {
    var msg = "아이콘 스티커를 못 만들었어요: " + (e && e.message ? e.message : e) + (e && e.line ? "  (line " + e.line + ")" : "");
    if (cfg) cfg.report = msg;
    else alert(msg);
  }

  function build(cfg) {
    var src;
    if (cfg && cfg.src) src = app.open(new File(cfg.src));
    else if (app.documents.length) src = app.activeDocument;
    else throw new Error("원본 .ai 를 먼저 열어 주세요");
    var srcName = decodeURI(src.name).replace(/\.ai$/i, "");

    var scriptDir = (new File($.fileName)).parent;
    var tpl = _templateFile(scriptDir, TEMPLATE_NAME);
    if (!tpl) throw new Error("templates/" + TEMPLATE_NAME + " 를 찾을 수 없어요");
    var outFile = cfg && cfg.out ? new File(cfg.out) : new File(tpl.parent.fsName + "/" + srcName.replace(/[^A-Za-z0-9_-]+/g, "_") + "_icons_1in.ai");
    if (!cfg && outFile.exists && !confirm(decodeURI(outFile.name) + " 가 이미 있어요. 덮어쓸까요?")) return "취소했어요.";

    var art = _richestGroup(src);
    if (!art) throw new Error("원본에서 벡터 그룹을 못 찾았어요");
    var leaves = [];
    _collectLeaves(art, leaves);
    var clusters = _cluster(leaves);

    var doc = app.open(tpl);
    var body = _findInfo(doc, "body");
    var header = _findInfo(doc, "header_right");
    var printLayer = doc.layers.add(); printLayer.name = "PrintData";
    var kissLayer = doc.layers.add(); kissLayer.name = "KissCut";
    var work = doc.layers.add(); work.name = "_work";
    var cut = _cutContour(doc);

    // 아이콘마다 한 번: 그림 그룹 + 흰 판 + 칼선 (작업 레이어, 0,0 근처)
    var icons = [], warn = [];
    for (var i = 0; i < clusters.length; i++) {
      var ic = _makeIcon(doc, work, clusters[i]);
      ic.name = "icon_" + (i + 1);
      if (ic.pieces > 1) warn.push(ic.name + " 칼선 밖 조각 " + (ic.pieces - 1) + "개");
      icons.push(ic);
    }

    var bb = body.geometricBounds;
    var cell = STICKER_MM * MM, gap = GAP_MM * MM;
    var totalW = COLS * cell + (COLS - 1) * gap, totalH = ROWS * cell + (ROWS - 1) * gap;
    var x0 = (bb[0] + bb[2]) / 2 - totalW / 2, y0 = (bb[1] + bb[3]) / 2 + totalH / 2;
    var n = 0, maxW = 0, maxH = 0;
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var icn = icons[n % icons.length];
        var cx = x0 + c * (cell + gap) + cell / 2, cy = y0 - r * (cell + gap) - cell / 2;
        var g = icn.art.duplicate(printLayer, ElementPlacement.PLACEATEND);
        var k = icn.cut.duplicate(kissLayer, ElementPlacement.PLACEATEND);
        var cb = icn.cut.geometricBounds;
        var dx = cx - (cb[0] + cb[2]) / 2, dy = cy - (cb[1] + cb[3]) / 2;
        g.translate(dx, dy); k.translate(dx, dy);
        g.name = icn.name + "_" + (r + 1) + "_" + (c + 1);
        k.name = "cut_" + (r + 1) + "_" + (c + 1);
        _strokeCut(k, cut);
        var kb = k.geometricBounds;
        maxW = Math.max(maxW, kb[2] - kb[0]); maxH = Math.max(maxH, kb[1] - kb[3]);
        n++;
      }
    }
    work.remove();
    try { kissLayer.move(doc, ElementPlacement.PLACEATBEGINNING); } catch (eK) {}
    try { printLayer.move(doc, ElementPlacement.PLACEATEND); } catch (eP) {}
    if (header.typename === "TextFrame") header.contents = srcName + " · 1″ icons × " + n;
    doc.selection = null;

    var opts = new IllustratorSaveOptions();
    opts.compatibility = Compatibility.ILLUSTRATOR24;
    opts.pdfCompatible = true;
    doc.saveAs(outFile, opts);
    return "완료: 아이콘 스티커 1″\n\n아이콘 " + icons.length + "종 → " + n + "장 (" + COLS + "단 × " + ROWS + "줄 · 간격 " + GAP_MM + "mm)\n" +
      "칼선 긴 변 " + STICKER_MM + "mm · 흰 테두리 " + BORDER_MM + "mm (가장 큰 칼선 " + (maxW / MM).toFixed(2) + "×" + (maxH / MM).toFixed(2) + "mm)\n" +
      (warn.length ? "⚠ " + warn.join(" · ") + "\n" : "") +
      "저장: " + outFile.fsName;
  }

  // 아이콘 하나 — 원본 조각들을 작업 레이어로 복사 → 칼선 긴 변이 STICKER_MM 이 되게 크기 → 흰 판·칼선
  function _makeIcon(doc, layer, cl) {
    var grp = layer.groupItems.add();
    // 다른 문서로는 레이어에만 복사된다 (그룹으로 바로 넣으면 MRAP) → 복사한 뒤 그룹으로 옮긴다
    for (var i = 0; i < cl.items.length; i++) cl.items[i].duplicate(layer, ElementPlacement.PLACEATEND).move(grp, ElementPlacement.PLACEATEND);
    var gb = grp.geometricBounds, w = gb[2] - gb[0], h = gb[1] - gb[3];
    var target = (STICKER_MM - 2 * BORDER_MM) * MM;
    var s = target / Math.max(w, h) * 100;
    grp.resize(s, s, true, true, true, true, s);
    grp.left = 0; grp.top = 0;

    // 합친 윤곽 → (BORDER + CLOSE) 키움 → CLOSE 줄임 → 가장 큰 바깥선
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

    // 칼선 긴 변을 정확히 STICKER_MM 로 (테두리 모양이 그림 끝을 살짝 넘거나 모자라는 만큼 보정)
    var ob = outer.geometricBounds, ol = Math.max(ob[2] - ob[0], ob[1] - ob[3]);
    var k = STICKER_MM * MM / ol * 100;
    var plate = outer.duplicate(layer, ElementPlacement.PLACEATEND);
    _fill(plate, "FFFFFF");
    plate.name = "white_plate";
    var pack = layer.groupItems.add();
    grp.move(pack, ElementPlacement.PLACEATBEGINNING);
    plate.move(pack, ElementPlacement.PLACEATEND);        // 판이 그림 아래
    var both = layer.groupItems.add();
    pack.move(both, ElementPlacement.PLACEATEND);
    outer.move(both, ElementPlacement.PLACEATEND);
    both.resize(k, k, true, true, true, true, k, Transformation.CENTER);
    pack.move(layer, ElementPlacement.PLACEATEND);
    outer.move(layer, ElementPlacement.PLACEATEND);
    both.remove();
    return { art: pack, cut: outer, pieces: pieces, name: "" };
  }

  // ── 원본 고르기 · 아이콘 묶기 ───────────────────────────────────
  function _richestGroup(doc) {
    var best = null, bn = 0;
    for (var i = 0; i < doc.groupItems.length; i++) {
      var g = doc.groupItems[i];
      if (g.parent.typename === "GroupItem") continue;
      var n = 0;
      try { n = g.pathItems.length + g.compoundPathItems.length; } catch (e) {}
      var stack = [g], cnt = 0;
      while (stack.length) {
        var it = stack.pop();
        if (it.typename === "GroupItem") { for (var k = 0; k < it.pageItems.length; k++) stack.push(it.pageItems[k]); }
        else if (it.typename === "PathItem" || it.typename === "CompoundPathItem") cnt++;
      }
      if (cnt > bn) { bn = cnt; best = g; }
    }
    return best;
  }

  // 그룹을 풀어 패스·컴파운드 단위로 (클립 그룹은 통째로)
  function _collectLeaves(it, out) {
    if (it.typename === "GroupItem" && !it.clipped) { for (var i = 0; i < it.pageItems.length; i++) _collectLeaves(it.pageItems[i], out); }
    else if (!it.hidden) out.push(it);
  }

  // 바운딩 박스가 CLUSTER_TOL_PT 안에서 닿는 조각끼리 (union-find) → 위 줄부터 왼쪽→오른쪽
  function _cluster(items) {
    var n = items.length, par = [], bx = [], i, j;
    for (i = 0; i < n; i++) { par.push(i); bx.push(items[i].visibleBounds); }
    function find(a) { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }
    var t = CLUSTER_TOL_PT;
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
      var a = bx[i], b = bx[j];
      if (a[0] - t <= b[2] && b[0] - t <= a[2] && a[3] - t <= b[1] && b[3] - t <= a[1]) { var ra = find(i), rb = find(j); if (ra !== rb) par[ra] = rb; }
    }
    var map = {}, list = [];
    for (i = 0; i < n; i++) {
      var r = find(i);
      if (!map[r]) { map[r] = { items: [], b: bx[i].slice(0) }; list.push(map[r]); }
      var m = map[r], q = bx[i];
      m.items.push(items[i]);
      m.b = [Math.min(m.b[0], q[0]), Math.max(m.b[1], q[1]), Math.max(m.b[2], q[2]), Math.min(m.b[3], q[3])];
    }
    // 작은 덩어리(가장 큰 아이콘 긴 변의 SMALL_K 미만 — 머그 위 하트·반짝이) = 가장 가까운 큰 아이콘에 붙인다
    var mx = 0;
    for (i = 0; i < list.length; i++) mx = Math.max(mx, list[i].b[2] - list[i].b[0], list[i].b[1] - list[i].b[3]);
    var keep = [], small = [];
    for (i = 0; i < list.length; i++) (Math.max(list[i].b[2] - list[i].b[0], list[i].b[1] - list[i].b[3]) >= SMALL_K * mx ? keep : small).push(list[i]);
    for (i = 0; i < small.length; i++) {
      var s = small[i], best = null, bd = 1e9;
      for (j = 0; j < keep.length; j++) {
        var kb = keep[j].b;
        var gx = Math.max(0, kb[0] - s.b[2], s.b[0] - kb[2]), gy = Math.max(0, s.b[3] - kb[1], kb[3] - s.b[1]);
        var dd = Math.sqrt(gx * gx + gy * gy);
        if (dd < bd) { bd = dd; best = keep[j]; }
      }
      if (!best || bd > 0.25 * mx) continue;            // 멀리 떨어진 얼룩은 버림
      for (var si = 0; si < s.items.length; si++) best.items.push(s.items[si]);
      best.b = [Math.min(best.b[0], s.b[0]), Math.max(best.b[1], s.b[1]), Math.max(best.b[2], s.b[2]), Math.min(best.b[3], s.b[3])];
    }
    // 줄: 세로 가운데가 앞 줄 가운데에서 큰 아이콘 높이의 절반 안이면 같은 줄
    keep.sort(function (p, q) { return ((q.b[1] + q.b[3]) / 2) - ((p.b[1] + p.b[3]) / 2); });
    var rows = [];
    for (i = 0; i < keep.length; i++) {
      var cy = (keep[i].b[1] + keep[i].b[3]) / 2, row = rows.length ? rows[rows.length - 1] : null;
      if (row && Math.abs(row.cy - cy) < 0.5 * mx) row.items.push(keep[i]);
      else rows.push({ cy: cy, items: [keep[i]] });
    }
    var out = [];
    for (i = 0; i < rows.length; i++) {
      rows[i].items.sort(function (p, q) { return p.b[0] - q.b[0]; });
      for (j = 0; j < rows[i].items.length; j++) out.push(rows[i].items[j]);
    }
    return out;
  }

  // ── 패스 도구 (Everstory_xmas.jsx 와 같은 방식) ─────────────────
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
  function _templateFile(dir, name) {
    var cands = [dir.fsName + "/templates/" + name, dir.parent.fsName + "/templates/" + name];
    for (var i = 0; i < cands.length; i++) { var f = new File(cands[i]); if (f.exists) return f; }
    return null;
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
