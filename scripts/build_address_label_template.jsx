// ═══════════════════════════════════════════════════════════════
//  templates/address_label.ait 칸 크기 다시 만들기 (Illustrator)
//
//  주소 라벨의 칸 위치 SOT 는 템플릿이다 (Everstory_address_labels.jsx 가 cut_N 실좌표를
//  읽는다). 칸 크기를 바꿀 땐 이 스크립트의 CELL_W_MM 만 고치고 다시 돌린다.
//
//  하는 일: 지금 템플릿을 열어 (1) cut_1~12 를 새 크기로 다시 그리고 (2) OPOS 마크 4개와
//  XY 선을 **지금 템플릿과 같은 간격**으로 새 칸 묶음 바깥에 옮긴다. 마크 크기·XY 선 두께·
//  칼선 색(CutContour)·선 굵기·모서리 반경은 지금 템플릿 값 그대로 읽어 쓴다.
//  저장 = OUT_PATH 에 .ai — Illustrator 가 .ait 로 저장을 못 해서, 쉘에서 이름을 바꿔
//  templates/address_label.ait 로 넣는다 (.ai 를 .ait 로 바꾸면 템플릿으로 열린다, 2026-11-10 확인).
//
//  2026-11-10: 77.04x34.24 → 80 x 35.56mm (사용자 "최소 80mm 폭", 비율 4:9 유지).
//  자리가 넓어지면서 마크가 시트 가장자리에서 20 → 17mm 로 들어온다.
// ═══════════════════════════════════════════════════════════════

(function () {
  var MM = 2.834645;
  var COLS = 2;
  var ROWS = 6;
  var CELL_W_MM = 80;
  var CELL_H_MM = CELL_W_MM * 4 / 9;   // 기존 77.04 x 34.24 비율 그대로
  var GAP_MM = 2.44;                   // 칸 사이 (기존과 같음)

  var ROOT = (new File($.fileName)).parent.parent.fsName;
  var SRC = new File(ROOT + "/templates/address_label.ait");
  var cfg = $.global.__EVERSTORY_BUILD_LABEL__ || {};
  $.global.__EVERSTORY_BUILD_LABEL__ = undefined;
  var OUT_PATH = cfg.outPath || (ROOT + "/templates/address_label_new.ai");
  var log = [];

  function mmBounds(ab, it) {
    var b = it.geometricBounds;
    return {
      x: (b[0] - ab[0]) / MM, y: (ab[1] - b[1]) / MM,
      r: (b[2] - ab[0]) / MM, b: (ab[1] - b[3]) / MM
    };
  }

  function moveTo(ab, it, xMm, yMm) {
    var m = mmBounds(ab, it);
    it.translate((xMm - m.x) * MM, -(yMm - m.y) * MM);
  }

  var before = {};
  var i;
  for (i = 0; i < app.documents.length; i++) before[app.documents[i].name] = true;
  app.open(SRC);
  // app.open 이 엉뚱한 핸들을 돌려줄 때가 있다 — 새로 생긴 문서를 이름으로 찾는다.
  var doc = null;
  for (i = 0; i < app.documents.length; i++) {
    if (!before[app.documents[i].name]) doc = app.documents[i];
  }
  if (!doc) throw new Error("템플릿을 연 문서를 못 찾았다");
  var ab = doc.artboards[0].artboardRect;
  var sheetW = (ab[2] - ab[0]) / MM;

  // ── 지금 템플릿에서 칸 묶음·마크 간격을 읽는다 ──────────────
  var cutLyr = doc.layers.getByName("KissCut");
  var regLyr = doc.layers.getByName("Regmark");
  var cuts = [];
  for (i = 0; i < cutLyr.pageItems.length; i++) {
    if (/^cut_\d+$/.test(cutLyr.pageItems[i].name)) cuts.push(cutLyr.pageItems[i]);
  }
  var old = { x: 1e9, y: 1e9, r: -1e9, b: -1e9 };
  for (i = 0; i < cuts.length; i++) {
    var cb = mmBounds(ab, cuts[i]);
    if (cb.x < old.x) old.x = cb.x;
    if (cb.y < old.y) old.y = cb.y;
    if (cb.r > old.r) old.r = cb.r;
    if (cb.b > old.b) old.b = cb.b;
  }
  var proto = cuts[0];
  var pp = proto.pathPoints;
  // 모서리 반경 = 둥근 사각형의 왼쪽 위 두 앵커 사이 (지금 템플릿 2.446mm)
  var cornerMm = 0;
  for (i = 0; i < pp.length; i++) {
    var a = pp[i].anchor;
    var d = (a[0] - proto.geometricBounds[0]) / MM;
    if (d > 0.01 && (proto.geometricBounds[1] - a[1]) / MM < 0.01 && (cornerMm === 0 || d < cornerMm)) cornerMm = d;
  }
  var strokeColor = proto.strokeColor;
  var strokeWidth = proto.strokeWidth;

  var marks = [], xyLine = null;
  for (i = 0; i < regLyr.pageItems.length; i++) {
    var it = regLyr.pageItems[i];
    if (it.name === "OPOS XY Line") xyLine = it;
    else marks.push(it);
  }
  var mk = { x: 1e9, y: 1e9, r: -1e9, b: -1e9 };
  for (i = 0; i < marks.length; i++) {
    var mb = mmBounds(ab, marks[i]);
    if (mb.x < mk.x) mk.x = mb.x;
    if (mb.y < mk.y) mk.y = mb.y;
    if (mb.r > mk.r) mk.r = mb.r;
    if (mb.b > mk.b) mk.b = mb.b;
  }
  var markW = mmBounds(ab, marks[0]).r - mmBounds(ab, marks[0]).x;
  var xyB = mmBounds(ab, xyLine);
  // 칸 묶음 → 마크 묶음 바깥 간격 (위·아래·좌·우), XY 선은 마크 안쪽 끝에서 띄운 거리
  var off = { top: old.y - mk.y, bottom: mk.b - old.b, left: old.x - mk.x, right: mk.r - old.r };
  var xyInset = xyB.x - (mk.x + markW);
  var oldCenterY = (mk.y + mk.b) / 2;
  log.push("old cells " + (old.r - old.x).toFixed(2) + "x" + (old.b - old.y).toFixed(2) +
           " · marks " + mk.x.toFixed(2) + "," + mk.y.toFixed(2) + "→" + mk.r.toFixed(2) + "," + mk.b.toFixed(2) +
           " · corner " + cornerMm.toFixed(3) + " · xyInset " + xyInset.toFixed(2));

  // ── 새 칸 묶음 — 가로 가운데, 세로는 지금 마크 묶음 가운데 높이 유지 ─────
  var blockW = COLS * CELL_W_MM + (COLS - 1) * GAP_MM;
  var blockH = ROWS * CELL_H_MM + (ROWS - 1) * GAP_MM;
  var markSpanH = blockH + off.top + off.bottom;
  var cellX0 = (sheetW - blockW) / 2;
  var cellY0 = oldCenterY - markSpanH / 2 + off.top;

  // 활성 레이어가 잠긴 Regmark 면 KissCut 에 새로 그려도 "Target layer cannot be modified"
  // (2026-11-10 실측) — 그릴 레이어를 먼저 활성으로.
  doc.activeLayer = cutLyr;
  var r, c;
  for (r = 0; r < ROWS; r++) {
    for (c = 0; c < COLS; c++) {
      var n = r * COLS + c + 1;
      var x = cellX0 + c * (CELL_W_MM + GAP_MM);
      var y = cellY0 + r * (CELL_H_MM + GAP_MM);
      var rect = cutLyr.pathItems.roundedRectangle(
        ab[1] - y * MM, ab[0] + x * MM, CELL_W_MM * MM, CELL_H_MM * MM,
        cornerMm * MM, cornerMm * MM, false);
      rect.filled = false;
      rect.stroked = true;
      rect.strokeColor = strokeColor;
      rect.strokeWidth = strokeWidth;
      rect.name = "cut_" + n;
    }
  }
  for (i = 0; i < cuts.length; i++) cuts[i].remove();

  // ── 마크·XY 선을 같은 간격으로 옮긴다 ──────────────────────
  var nm = {
    x: cellX0 - off.left, y: cellY0 - off.top,
    r: cellX0 + blockW + off.right, b: cellY0 + blockH + off.bottom
  };
  var wasLocked = regLyr.locked;
  regLyr.locked = false;
  for (i = 0; i < marks.length; i++) {
    var m0 = mmBounds(ab, marks[i]);
    var isLeft = (m0.x + m0.r) / 2 < sheetW / 2;
    var isTop = m0.y < oldCenterY;
    var tx = nm.r - markW;
    if (isLeft) tx = nm.x;
    var ty = nm.b - (m0.b - m0.y);
    if (isTop) ty = nm.y;
    moveTo(ab, marks[i], tx, ty);
  }
  // XY 선 — 양쪽 마크 안쪽 끝에서 xyInset 만큼, 두께·세로 자리(아래 마크와 같은 높이)는 그대로
  var xyW = (nm.r - markW - xyInset) - (nm.x + markW + xyInset);
  var curW = xyB.r - xyB.x;
  xyLine.resize(xyW / curW * 100, 100, true, false, false, false, 100, Transformation.LEFT);
  moveTo(ab, xyLine, nm.x + markW + xyInset, nm.b - (xyB.b - xyB.y));
  regLyr.locked = wasLocked;

  log.push("new cells " + CELL_W_MM.toFixed(2) + "x" + CELL_H_MM.toFixed(2) + " at " + cellX0.toFixed(2) + "," + cellY0.toFixed(2) +
           " · marks " + nm.x.toFixed(2) + "," + nm.y.toFixed(2) + "→" + nm.r.toFixed(2) + "," + nm.b.toFixed(2) +
           " · xy " + xyW.toFixed(2));

  var so = new IllustratorSaveOptions();
  so.pdfCompatible = true;
  doc.saveAs(new File(OUT_PATH), so);
  log.push("saved " + doc.fullName);
  doc.close(SaveOptions.DONOTSAVECHANGES);
  cfg.log = log.join("\n");
  $.global.__EVERSTORY_BUILD_LABEL_RESULT__ = cfg.log;
})();
