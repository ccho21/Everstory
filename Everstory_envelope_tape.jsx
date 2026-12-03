// ═══════════════════════════════════════════════════════════════
//  Everstory 봉투 테이프 스티커 — B 크림 + 클레이 줄무늬 + 가운데 로고 (2026-10-20)
//
//  포장 봉투 이음새에 붙이는 테이프 느낌 스티커. 주문과 상관없는 고정 디자인이라 대화창 없이 A5 한 장을 만든다.
//  시안 = 아티팩트 1CJFsCoX7ANckE86dmB1vA ROUND 1 의 B (사용자 2026-10-20 "이걸로 만들어보자").
//
//  한 장 = template_cutout_v2.ait 본문(info > body) 가운데에 TAPE_L_MM × TAPE_W_MM 띠 TAPE_ROWS 줄 × TAPE_COLS 단 (간격 TAPE_GAP_MM).
//  띠 하나 (위→아래):
//   · PrintData — 크림 바탕 + 클레이 세로 줄무늬 + 가운데 크림 라벨 + 로고. 그림은 칼선보다 BLEED_MM 바깥까지 깔고
//     그 직사각형으로 자른다 (칼선이 조금 밀려도 흰 종이가 안 보이게).
//   · KissCut — 양 끝 지그재그 (테이프 커터로 뜯은 모양) 칼선 하나, CutContour.
//  로고 = 'everstory' 만 (2026-10-20 사용자 "스튜디오를 빼고 everstory 만") — logo_template.ai 실측 서체·자간
//  (Jost-Light · 454) 으로 쓰고 윤곽선으로 바꾼다 (서체 없는 컴퓨터에서 열어도 그대로).
//
//  사용: File → Scripts → Other Script → 이 파일. 결과 = templates/envelope_tape_b_v1.ai (확인 창에서 "예" 일 때만 덮어쓴다).
//        테스트 훅 $.global.__EVERSTORY_TAPE_BUILD__ = { out: "<폴더>" } → 그 폴더에 쓰고 요약을 cfg.report 에 (창 없음).
// ═══════════════════════════════════════════════════════════════

// #target illustrator

(function () {
  "use strict";

  var MM = 2.834645;
  var TEMPLATE_NAME = "template_cutout_v2.ait";
  var OUT_NAME = "envelope_tape_b_v1.ai";

  // ── 띠 ─────────────────────────────────────────────────────
  var TAPE_L_MM = 65;          // 10-30 130 → 65 (사용자 "가로를 반으로 잘라서 2 컬럼")
  var TAPE_COLS = 2;           // 2 × 65 + 3 = 133mm ≤ 본문 142mm
  // 10-30 사용자: "스티커가 12mm 가 되어야 한다. 칼선까지 포함해서 14mm" — 칼선(스티커) 12mm · 인쇄 그림 14mm(위아래 블리드 1mm).
  //   라벨·로고는 20mm 띠 시안의 0.6 배.
  var TAPE_W_MM = 12;
  var TAPE_ROWS = 11;          // 11 × 12 + 10 × 3 = 162mm ≤ 본문 175mm
  var TAPE_GAP_MM = 3;         // 칼선 사이 (위아래 · 좌우 같음) — 블리드 둘(1 × 2)보다 1mm 넓게
  var BLEED_MM = 1;            // 그림을 칼선 밖으로 — 칼선이 밀려도 흰 종이가 안 보이게 (그림 = 14mm)
  var ZIG_TEETH = 6;           // 끝 지그재그 이 수 (12mm ÷ 6 = 이 하나 2mm)
  var ZIG_DEPTH_MM = 1.2;

  // ── 무늬 (시안 B 그대로) ──────────────────────────────────────
  var CREAM = "F6EFE2";
  var CLAY = "A9503C";         // 웹 디자인 시스템 --es-clay
  var STRIPE_PITCH_MM = 5;     // 줄무늬 간격
  var STRIPE_W_MM = 0.8;       // 줄 굵기 (10-20 1.4 → 0.8 사용자 "너무 두꺼워")
  var LABEL_W_MM = 36;         // 가운데 크림 라벨 (20mm 띠의 60 × 0.6)
  var LABEL_H_MM = 8;
  var LABEL_R_MM = 0.5;

  // ── 로고 'everstory' (logo_template.ai 실측 서체·자간) ───────────
  var LOGO_FONTS = ["Jost-Light", "Jost-Regular"];
  var LOGO_TRACKING = 454;
  var LOGO_W_MM = 26;          // 잉크 폭 — 라벨 36mm 안 좌우 5mm 씩 (44 × 0.6)

  var cfg = null;
  try { cfg = $.global.__EVERSTORY_TAPE_BUILD__; } catch (eG) {}
  try { $.global.__EVERSTORY_TAPE_BUILD__ = undefined; } catch (eC) {}

  try {
    var report = build(cfg);
    if (cfg) cfg.report = report;
    else alert(report);
  } catch (e) {
    var msg = "봉투 테이프를 못 만들었어요: " + (e && e.message ? e.message : e) + (e && e.line ? "  (line " + e.line + ")" : "");
    if (cfg) cfg.report = msg;
    else alert(msg);
  }

  function build(cfg) {
    var scriptDir = (new File($.fileName)).parent;
    var tpl = _templateFile(scriptDir, TEMPLATE_NAME);
    if (!tpl) throw new Error("templates/" + TEMPLATE_NAME + " 를 찾을 수 없어요");
    var outFolder = cfg && cfg.out ? new Folder(cfg.out) : tpl.parent;
    var outFile = new File(outFolder.fsName + "/" + OUT_NAME);
    if (!cfg && outFile.exists && !confirm(OUT_NAME + " 가 이미 있어요. 덮어쓸까요?")) return "취소했어요.";

    var doc = app.open(tpl);
    var body = _findInfo(doc, "body");
    var header = _findInfo(doc, "header_right");
    var printLayer = doc.layers.add(); printLayer.name = "PrintData";
    var kissLayer = doc.layers.add(); kissLayer.name = "KissCut";
    var cut = _cutContour(doc);

    var font = null;
    for (var f = 0; f < LOGO_FONTS.length && !font; f++) { try { font = app.textFonts.getByName(LOGO_FONTS[f]); } catch (eF) {} }

    var bb = body.geometricBounds;                       // [L, T, R, B] y 위로
    var L = TAPE_L_MM * MM, W = TAPE_W_MM * MM, gap = TAPE_GAP_MM * MM;
    var totalH = TAPE_ROWS * W + (TAPE_ROWS - 1) * gap;
    var totalW = TAPE_COLS * L + (TAPE_COLS - 1) * gap;
    var xLeft = (bb[0] + bb[2]) / 2 - totalW / 2;
    var yTop = (bb[1] + bb[3]) / 2 + totalH / 2;
    var cuts = 0;
    for (var r = 0; r < TAPE_ROWS; r++) {
      var top = yTop - r * (W + gap);
      for (var c = 0; c < TAPE_COLS; c++) {
        var x0 = xLeft + c * (L + gap);
        _drawTape(doc, printLayer, x0, top, L, W, font);
        var cp = _zigzagPath(kissLayer, x0, top, L, W);
        cp.filled = false; cp.stroked = true; cp.strokeColor = cut; cp.strokeWidth = 0.25;
        cp.name = "tape_" + (r + 1) + "_" + (c + 1);
        cuts++;
      }
    }
    // z-order 위→아래 = KissCut → info → PrintData (고정 컨벤션)
    try { kissLayer.move(doc, ElementPlacement.PLACEATBEGINNING); } catch (eK) {}
    try { printLayer.move(doc, ElementPlacement.PLACEATEND); } catch (eP) {}
    if (header.typename === "TextFrame") header.contents = "Envelope tape B · " + TAPE_L_MM + "×" + TAPE_W_MM + "mm × " + (TAPE_ROWS * TAPE_COLS);
    doc.selection = null;

    var opts = new IllustratorSaveOptions();
    opts.compatibility = Compatibility.ILLUSTRATOR24;
    opts.pdfCompatible = true;
    doc.saveAs(outFile, opts);
    return "완료: 봉투 테이프 B\n\n띠 " + TAPE_L_MM + "×" + TAPE_W_MM + "mm × " + cuts + "장 (" + TAPE_ROWS + "줄 × " + TAPE_COLS + "단 · 간격 " + TAPE_GAP_MM + "mm · 블리드 " + BLEED_MM + "mm)\n" +
      "로고: everstory · " + (font ? font.name : "기본 서체 ⚠ Jost 없음") + " · 폭 " + LOGO_W_MM + "mm · 윤곽선\n" +
      "저장: " + outFile.fsName;
  }

  // 띠 한 줄 그림 — (x, top) = 칼선 직사각형 왼쪽 위 (y 위로)
  function _drawTape(doc, layer, x, top, L, W, font) {
    var b = BLEED_MM * MM;
    var grp = layer.groupItems.add();
    grp.name = "tape_art";
    // 바탕
    _fill(grp.pathItems.rectangle(top + b, x - b, L + 2 * b, W + 2 * b), CREAM);
    // 줄무늬 — 가운데에서 대칭이 되게 띠 가운데부터 간격대로
    var pitch = STRIPE_PITCH_MM * MM, sw = STRIPE_W_MM * MM, cx = x + L / 2;
    var n = Math.ceil((L / 2 + b) / pitch) + 1;
    for (var i = -n; i <= n; i++) {
      var sx = cx + i * pitch - sw / 2;
      if (sx + sw < x - b || sx > x + L + b) continue;
      _fill(grp.pathItems.rectangle(top + b, sx, sw, W + 2 * b), CLAY);
    }
    // 가운데 라벨
    var lw = LABEL_W_MM * MM, lh = LABEL_H_MM * MM, lr = LABEL_R_MM * MM;
    _fill(grp.pathItems.roundedRectangle(top - (W - lh) / 2, cx - lw / 2, lw, lh, lr, lr), CREAM);
    // 로고
    var logo = _logo(grp, font);
    var gb = logo.geometricBounds, w = gb[2] - gb[0], h = gb[1] - gb[3];
    var k = LOGO_W_MM * MM / w * 100;
    logo.resize(k, k);
    gb = logo.geometricBounds; w = gb[2] - gb[0]; h = gb[1] - gb[3];
    logo.left = cx - w / 2;
    logo.top = top - W / 2 + h / 2;
    // 블리드 직사각형으로 자른다
    var clip = grp.pathItems.rectangle(top + b, x - b, L + 2 * b, W + 2 * b);
    clip.move(grp, ElementPlacement.PLACEATBEGINNING);
    clip.clipping = true;
    grp.clipped = true;
    return grp;
  }

  // 'everstory' 윤곽선 (클레이)
  function _logo(container, font) {
    var tf = container.textFrames.pointText([0, 0]);
    tf.contents = "everstory";
    var a = tf.textRange.characterAttributes;
    if (font) a.textFont = font;
    a.size = 20;
    a.tracking = LOGO_TRACKING;
    a.fillColor = _rgb(CLAY);
    var out = tf.createOutline();
    out.name = "logo_everstory";
    return out;
  }

  // 양 끝 지그재그 칼선 — 위 변 → 오른쪽 이빨 → 아래 변 → 왼쪽 이빨
  function _zigzagPath(layer, x, top, L, W) {
    var d = ZIG_DEPTH_MM * MM, n = ZIG_TEETH, step = W / n, pts = [];
    pts.push([x, top], [x + L, top]);
    for (var i = 0; i < n; i++) pts.push([x + L - d, top - (i + 0.5) * step], [x + L, top - (i + 1) * step]);
    pts.push([x, top - W]);
    for (var j = n - 1; j >= 0; j--) pts.push([x + d, top - (j + 0.5) * step], [x, top - j * step]);
    pts.pop();                                          // 마지막 점 = 시작점 (closed 가 잇는다)
    var p = layer.pathItems.add();
    p.setEntirePath(pts);
    p.closed = true;
    return p;
  }

  function _fill(item, hex) { item.stroked = false; item.filled = true; item.fillColor = _rgb(hex); return item; }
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
