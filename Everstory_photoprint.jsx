// Everstory — Photo Print Sheet (사각 사진 인화 배치 · 누끼 없음)
//
// 목적:
//   고른 사진을 사진마다 정한 크기(여러 크기를 한 용지에 섞어도 됨)로 용지에 놓는다. '빈 곳 채우기'를 켜면
//   정한 장수를 다 놓은 뒤 남는 자리를 고른 사진으로 돌아가며 반복해 용지를 꽉 채운다. 한 장에 안 들어가면
//   대지를 늘려 다음 장으로 이어 간다. 주문과 무관한 단독 스크립트로 시작했다
//   (2026-11-14 사용자 "주문 보드 앱하고 합칠 필요는 없어" · "페이지에 꽉 채우고 다른 사이즈들도 같이").
//   2026-12-04 부터 주문 보드 툴바 `사진 인화` 화면도 이 스크립트로 만든다 (아래 '주문 보드' — 대화창 실행은 그대로).
//
// 대화창:
//   사진 목록 = 줄마다 사진 · 크기 · 장수. 같은 사진을 다른 크기로도 넣으려면 '고른 줄 한 줄 더'.
//   목록에서 줄을 고르고 아래 칸(프리셋 · 가로 · 세로 · 단위 · 장수)을 바꾸면 고른 줄 전부에 바로 들어간다.
//   아무 줄도 안 골랐을 때 그 칸 값은 새로 추가하는 사진의 기본값이다.
//
// 배치 (guillotine 패킹, mm):
//   - 칸을 간격만큼 부풀려 놓는다 → 이웃 사이 = 간격, 바깥 = 여백 이상
//   - 정한 칸(사진마다 장수)을 큰 것부터 앞 대지에 먼저 넣고, 안 들어가면 새 대지
//   - 빈 곳 채우기: 대지마다 남은 자리에 목록 순서대로 돌아가며 넣고, 한 바퀴 동안 하나도 안 들어가면 끝
//   - 칸은 90° 돌려 놓을 수 있다 (사진도 같이 돈다). 빈 자리를 늘 끝에서 끝으로 나누므로 자르는 선이
//     용지(또는 그 조각)를 끝까지 가로지른다 → 재단기로 자를 수 있다
//   - 용지 방향 × 나누기 규칙 × 자리 고르기 규칙을 다 돌려, 대지가 적고 같으면 더 많이 채운 것을 고른다
//   - 대지마다 놓인 칸 묶음 전체를 용지 가운데로 옮긴다
//
// 그리기:
//   - 사진 방향이 칸과 다르면 90° 돌린다. 꽉 채우기는 칸(+블리드) 클리핑 마스크로 자르고, 전체 보이기는
//     칸 안에 맞춘다. 사진은 링크(.ai 가 가볍다 — 사진 파일을 옮기면 링크가 끊긴다)
//   - Illustrator 는 JPG 의 EXIF 회전을 따른다 (2026-11-14 확인) — 아이폰 JPG 를 따로 돌리지 않는다
//   - 해상도: JPEG·PNG·PSD 헤더에서 픽셀 수를 읽어 인쇄 ppi 를 계산, LOW_PPI 보다 낮으면 끝에 알린다
//   - 자르기 표시: 재단 표시(칸 모서리에서 변을 따라 바깥으로 — 다른 사진·블리드에 닿기 전에 멈춘다)
//     / CutContour 칼선(KissCut 레이어, mixed 규약 M=100 SPOT) / 없음
//   - HEIC 는 Illustrator 가 놓다가 멈춘다 (2026-11-14 확인) — 목록에서 빼고 개수만 알린다
//   - 문서는 저장하지 않고 열어 둔다
//
// 사용: File → Scripts → Other Script → Everstory_photoprint.jsx
// 주문 보드 `사진 인화` 화면 (2026-12-04 — 사용자 "일러스트에서 배치, pdf 로 export 하고 출력은 pdf 에서"):
//   보드가 $.global.__EVERSTORY_LAUNCH__ = { photoprint: 1, paperW, paperH, land, crop, bleed, marks, margin, gap,
//   rows: [{ file, name, w, h, unit }], pages: [[{ e, x, y, w, h }]], out: { ai, pdf } } 로 넘기면 (읽자마자 지운다)
//   대화창 없이 **받은 자리 그대로** 그린다 — 배치 계산·가운데 옮기기를 하지 않는다 (x·y = 용지 왼쪽 위에서 mm,
//   w·h = 놓인 칸 크기, bleed = 보드가 칸 사이를 보고 줄인 값). 다 그리면 out.ai 로 저장하고, 칼선(KissCut)을 끈 채
//   out.pdf 로 저장한 뒤 문서를 닫는다 (보드가 PDF 를 Acrobat 으로 연다 → 인쇄는 PDF 에서). .ai 에는 칼선이 켜져 있다.
// 시험: $.global.__EVERSTORY_PHOTOPRINT_TEST__ = { entries: [{ file, w, h, unit: "in"|"mm", count }],
//        paperW, paperH, orient, margin, gap, crop, bleed, marks, fillPage } 면 대화창 없이 그 값으로 돌고
//        alert 대신 lastMessage · result 에 쓴다. { dialogProbe: function (ui) {…} } 면 대화창을 만들기만 하고
//        화면에 띄우지 않은 채 ui 를 넘긴다 (모달 창이 osascript 를 막지 않게 — show 바꿔치기는 안 먹힌다).

// #target illustrator

(function () {
  "use strict";

  var SCRIPT_TITLE = "Everstory Photo Print (v0.2)";
  var MM_TO_PT = 2.834645;
  var IN_TO_MM = 25.4;
  var EPS = 1e-6;

  // 넣을 수 있는 사진 — Illustrator 가 바로 링크로 놓는 형식만.
  var PHOTO_EXT_RE = /\.(jpe?g|png|tiff?|psd)$/i;
  // 아이폰 HEIC 는 Illustrator 가 놓다가 멈춘다 — 고른 목록에서 빼고 개수만 알린다.
  var SKIP_EXT_RE = /\.(heic|heif)$/i;

  // 사진 크기 프리셋 (세로 기준 — 칸 방향은 배치가 정한다). unit 0 = inch · 1 = mm. 작은 것부터.
  // 2.5 × 3.5″ 는 지갑에 넣기엔 커서 '지갑' 이름을 뺐고, 작은 사진은 한국 증명사진(반명함 3 × 4cm)으로 둔다
  // (2026-11-14 사용자 "지갑에 들어가는 사이즈가 너무 큰데 … 한국 증명사진 사이즈로 하나 빼놓고").
  var PHOTO_PRESETS = [
    { label: "증명사진 3 × 4cm", w: 30, h: 40, unit: 1 },
    { label: "2 × 2″ 정사각", w: 2, h: 2, unit: 0 },
    { label: "2 × 3″", w: 2, h: 3, unit: 0 },
    { label: "2.5 × 3.5″", w: 2.5, h: 3.5, unit: 0 },
    { label: "3 × 3″ 정사각", w: 3, h: 3, unit: 0 },
    { label: "3.5 × 5″", w: 3.5, h: 5, unit: 0 },
    { label: "4 × 4″ 정사각", w: 4, h: 4, unit: 0 },
    { label: "4 × 6″", w: 4, h: 6, unit: 0 },
    { label: "5 × 7″", w: 5, h: 7, unit: 0 },
    { label: "직접 입력", w: 0, h: 0, unit: 0 }
  ];
  var PHOTO_PRESET_DEFAULT = 7;   // 4 × 6″

  // 용지 프리셋 (mm, 세로 기준).
  var PAPER_PRESETS = [
    { label: "Letter 8.5 × 11″", w: 215.9, h: 279.4 },
    { label: "A4 210 × 297", w: 210, h: 297 },
    { label: "A5 148 × 210", w: 148, h: 210 },
    { label: "4 × 6″ 인화지", w: 101.6, h: 152.4 },
    { label: "5 × 7″ 인화지", w: 127, h: 177.8 },
    { label: "A3 297 × 420", w: 297, h: 420 },
    { label: "A3+ 329 × 483", w: 329, h: 483 },
    { label: "직접 입력", w: 0, h: 0 }
  ];
  var PAPER_PRESET_DEFAULT = 0;   // Letter

  var ORIENT_LABELS = ["자동 (잘 들어가는 쪽)", "세로", "가로"];
  var CROP_LABELS = ["꽉 채우기 (넘치는 부분 잘라냄)", "사진 전체 보이기 (남는 곳 흰 여백)"];
  var MARK_LABELS = ["재단 표시 (칸 모서리 바깥)", "칼선 CutContour (Summa)", "없음"];
  var MARK_TRIM = 0, MARK_CUT = 1, MARK_NONE = 2;

  var DEF_MARGIN_MM = 5;
  var DEF_GAP_MM = 3;
  var DEF_BLEED_MM = 1;          // 꽉 채우기에서만. 간격의 절반·여백을 넘지 않게 줄인다
  var DEF_FILL_PAGE = true;      // 빈 곳 채우기 기본 켬 (2026-11-14 사용자 "꽉 채울 수 있도록")
  var TRIM_MARK_OFFSET_MM = 1;   // 재단 표시가 블리드 끝에서 떨어지는 거리
  var TRIM_MARK_LEN_MM = 5;
  var TRIM_MARK_MIN_MM = 1;      // 이보다 짧아지면 안 그린다
  var MARK_CLEAR_MM = 0.3;       // 재단 표시가 다른 사진 블리드 앞에서 멈추는 거리
  var TRIM_MARK_STROKE_PT = 0.25;
  var CUT_STROKE_PT = 0.25;
  var PAGE_SPACING_MM = 20;      // 대지 사이 간격
  var MAX_PAGES = 100;
  var LOW_PPI = 200;             // 이보다 낮으면 흐리게 나올 수 있다 (300 이 이상적)
  var PACK_RULES = 2;            // 빈 자리 나누기: 0 짧은 쪽 축 · 1 큰 빈칸 남기기
  var PACK_CHOICES = 2;          // 자리 고르기: 0 남는 넓이 최소 · 1 남는 짧은 변 최소
  // 칸 방향: 0 자유 · 1 입력한 방향만 · 2 전부 돌림. 자유만 쓰면 첫 칸을 엉뚱하게 눕혀 격자보다 덜 들어간다
  // (2026-11-14 시험: 2.5×3.5″ Letter 7칸 < 격자 8칸, 4×6 인화지 2×3 3칸 < 4칸) — 그래서 셋 다 돌려 고른다.
  var PACK_ROTS = 3;
  var MSG_MAX_ROWS = 15;         // 완료 창에 사진별 줄을 이만큼만

  var PDF_PRESET = "[Illustrator Default]";   // 보드에서 만들 때 PDF 저장 사전설정 — Everstory_export_pdf.jsx 와 같다
  var CUT_LAYER = "KissCut";                  // PDF 에서 끄는 칼선 레이어 (CutContour 모드)

  var testConfig = $.global.__EVERSTORY_PHOTOPRINT_TEST__;
  // 주문 보드 `사진 인화` 화면이 넘긴 자리 — consume-once (다른 스크립트 몫이어도 지운다: 남아 있으면 다음 실행을 오염시킨다).
  var launch = $.global.__EVERSTORY_LAUNCH__;
  $.global.__EVERSTORY_LAUNCH__ = undefined;

  // ── 메인 ─────────────────────────────────────────────
  var opt;
  if (launch && launch.photoprint) opt = _optsFromLaunch(launch);
  else if (testConfig && !testConfig.dialogProbe) opt = _optsFromTest(testConfig);
  else opt = _showDialog();
  if (!opt) return;

  var prevCoord = app.coordinateSystem;
  app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
  try {
    _build(opt);
  } catch (e) {
    _fail("만들다가 멈췄어요: " + ((e && e.message) ? e.message : String(e)) +
          ((e && e.line) ? ("  (line " + e.line + ")") : ""));
  }
  app.coordinateSystem = prevCoord;


  // ═══════════════════════════════════════════════════════
  //  배치 계산 (순수 계산 — mm, 위·왼쪽 원점, y 아래로)
  // ═══════════════════════════════════════════════════════
  // entries: [{ w, h, count }] · o: { paperW, paperH, orient, margin, gap, fillPage }
  function _packAll(entries, o) {
    var pShort = Math.min(o.paperW, o.paperH), pLong = Math.max(o.paperW, o.paperH);
    var papers = [];
    if (o.orient !== 2) papers.push({ w: pShort, h: pLong, land: false });
    if (o.orient !== 1) papers.push({ w: pLong, h: pShort, land: true });
    var best = null, lastFail = null;
    for (var pi = 0; pi < papers.length; pi++) {
      for (var rm = 0; rm < PACK_ROTS; rm++) {
        for (var ru = 0; ru < PACK_RULES; ru++) {
          for (var ch = 0; ch < PACK_CHOICES; ch++) {
            var res = _packOnce(entries, papers[pi].w, papers[pi].h, o, ru, ch, rm);
            if (!res.ok) { lastFail = res; continue; }
            res.paperLand = papers[pi].land;
            if (!best || res.pages.length < best.pages.length ||
                (res.pages.length === best.pages.length && res.area > best.area + EPS)) best = res;
          }
        }
      }
    }
    if (best) return best;
    if (lastFail) return lastFail;
    return { ok: false, reason: "용지 크기를 확인해 주세요" };
  }

  function _packOnce(entries, pw, ph, o, rule, choice, rotMode) {
    var g = o.gap;
    var W = pw - 2 * o.margin + g, H = ph - 2 * o.margin + g;
    if (W <= g + EPS || H <= g + EPS) return { ok: false, reason: "여백이 용지보다 커요" };
    var req = [], i, k;
    for (i = 0; i < entries.length; i++) {
      for (k = 0; k < entries[i].count; k++) {
        req.push({ e: i, w: entries[i].w + g, h: entries[i].h + g, area: entries[i].w * entries[i].h, seq: req.length });
      }
    }
    req.sort(function (a, b) {
      if (Math.abs(b.area - a.area) > EPS) return b.area - a.area;
      return a.seq - b.seq;
    });
    var pages = [], area = 0;
    for (i = 0; i < req.length; i++) {
      var it = req[i], done = false;
      for (var p = 0; p < pages.length && !done; p++) {
        var sp = _findSpot(pages[p], it.w, it.h, choice, rotMode);
        if (sp) { _placeIn(pages[p], sp, it.e, g, rule, false); done = true; }
      }
      if (!done) {
        if (pages.length >= MAX_PAGES) return { ok: false, reason: "대지가 " + MAX_PAGES + "장을 넘어요 — 장수를 줄여 주세요" };
        var pg = { free: [{ x: 0, y: 0, w: W, h: H }], items: [] };
        var sp2 = _findSpot(pg, it.w, it.h, choice, rotMode);
        if (!sp2) return { ok: false, reason: "사진 크기가 용지(여백 빼고)보다 커요", entry: it.e };
        _placeIn(pg, sp2, it.e, g, rule, false);
        pages.push(pg);
      }
      area += it.area;
    }
    if (o.fillPage && entries.length) {
      var ptr = 0;
      for (var q = 0; q < pages.length; q++) {
        var miss = 0;
        while (miss < entries.length) {
          var en = entries[ptr];
          var sp3 = _findSpot(pages[q], en.w + g, en.h + g, choice, rotMode);
          if (sp3) {
            _placeIn(pages[q], sp3, ptr, g, rule, true);
            area += en.w * en.h;
            miss = 0;
          } else {
            miss++;
          }
          ptr = (ptr + 1) % entries.length;
        }
      }
    }
    return { ok: true, pages: pages, area: area, paperW: pw, paperH: ph };
  }

  // 빈 자리 중 가장 잘 맞는 곳 (rotMode 가 허락하는 방향만). 점수가 같으면 위쪽, 그다음 왼쪽.
  function _findSpot(pg, w, h, choice, rotMode) {
    var best = null;
    for (var i = 0; i < pg.free.length; i++) {
      var f = pg.free[i];
      for (var r = 0; r < 2; r++) {
        if (r === 1 && Math.abs(w - h) < EPS) break;
        if (r === 0 && rotMode === 2 && Math.abs(w - h) >= EPS) continue;
        if (r === 1 && rotMode === 1) break;
        var iw = r ? h : w, ih = r ? w : h;
        if (iw > f.w + EPS || ih > f.h + EPS) continue;
        var s1, s2;
        if (choice === 0) {
          s1 = f.w * f.h - iw * ih;
          s2 = Math.min(f.w - iw, f.h - ih);
        } else {
          s1 = Math.min(f.w - iw, f.h - ih);
          s2 = Math.max(f.w - iw, f.h - ih);
        }
        var cand = { fi: i, iw: iw, ih: ih, rot: (r === 1), s1: s1, s2: s2, y: f.y, x: f.x };
        if (!best || _spotBetter(cand, best)) best = cand;
      }
    }
    return best;
  }

  function _spotBetter(a, b) {
    if (a.s1 < b.s1 - EPS) return true;
    if (a.s1 > b.s1 + EPS) return false;
    if (a.s2 < b.s2 - EPS) return true;
    if (a.s2 > b.s2 + EPS) return false;
    if (a.y < b.y - EPS) return true;
    if (a.y > b.y + EPS) return false;
    return a.x < b.x - EPS;
  }

  // 빈 자리 왼쪽 위에 놓고, 남은 L 자 자리를 끝에서 끝으로 한 번 잘라 두 직사각형으로 나눈다.
  function _placeIn(pg, sp, e, g, rule, isFill) {
    var f = pg.free[sp.fi];
    pg.free.splice(sp.fi, 1);
    pg.items.push({ e: e, x: f.x, y: f.y, w: sp.iw - g, h: sp.ih - g, rot: sp.rot, fill: isFill });
    var wr = f.w - sp.iw, hr = f.h - sp.ih, horiz;
    if (rule === 0) horiz = (wr <= hr);
    else horiz = (Math.max(f.w * hr, wr * sp.ih) >= Math.max(wr * f.h, sp.iw * hr));
    if (horiz) {
      _pushFree(pg, f.x + sp.iw, f.y, wr, sp.ih);
      _pushFree(pg, f.x, f.y + sp.ih, f.w, hr);
    } else {
      _pushFree(pg, f.x + sp.iw, f.y, wr, f.h);
      _pushFree(pg, f.x, f.y + sp.ih, sp.iw, hr);
    }
  }

  function _pushFree(pg, x, y, w, h) {
    if (w > EPS && h > EPS) pg.free.push({ x: x, y: y, w: w, h: h });
  }

  // 대지 하나의 칸 묶음을 용지 가운데로 옮기는 양 (mm).
  function _pageOffset(page, paperW, paperH, margin) {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (var i = 0; i < page.items.length; i++) {
      var it = page.items[i];
      if (it.x < x0) x0 = it.x;
      if (it.y < y0) y0 = it.y;
      if (it.x + it.w > x1) x1 = it.x + it.w;
      if (it.y + it.h > y1) y1 = it.y + it.h;
    }
    return {
      x: margin + ((paperW - 2 * margin) - (x1 - x0)) / 2 - x0,
      y: margin + ((paperH - 2 * margin) - (y1 - y0)) / 2 - y0
    };
  }

  function _effectiveBleed(crop, bleed, gap, margin) {
    if (!crop) return 0;
    var b = Math.min(bleed, gap / 2, margin);
    return b > 0 ? b : 0;
  }


  // ═══════════════════════════════════════════════════════
  //  시트 만들기
  // ═══════════════════════════════════════════════════════
  function _build(opt) {
    var R = opt.layout || _packAll(opt.entries, opt);   // 보드가 넘긴 자리면 계산하지 않는다
    if (!R.ok) {
      var why = R.reason;
      if (R.entry !== undefined) why += "\n(" + opt.entries[R.entry].name + " — " + _sizeLabel(opt.entries[R.entry]) + ")";
      _fail(why);
      return;
    }

    // 보드 자리: 블리드는 보드가 칸 사이를 보고 이미 줄여서 넘긴다 (손으로 옮긴 칸은 간격이 제각각이다).
    // if/else — ExtendScript 는 여러 줄 중첩 삼항에서 틀린 분기를 실행한 적이 있다 (2026-08-20 with_name 실측).
    var bleedMm;
    if (opt.layout) {
      bleedMm = (opt.crop && opt.bleed > 0) ? opt.bleed : 0;
    } else {
      bleedMm = _effectiveBleed(opt.crop, opt.bleed, opt.gap, opt.margin);
    }
    var bleed = bleedMm * MM_TO_PT;
    var nPages = R.pages.length;

    var doc = app.documents.add(DocumentColorSpace.RGB, R.paperW * MM_TO_PT, R.paperH * MM_TO_PT);
    var ab0 = doc.artboards[0].artboardRect;
    var pageW = ab0[2] - ab0[0], pageH = ab0[1] - ab0[3];
    var abCols = Math.ceil(Math.sqrt(nPages));
    var spacing = PAGE_SPACING_MM * MM_TO_PT;
    doc.artboards[0].name = "Page 1";
    for (var ai = 1; ai < nPages; ai++) {
      var ac = ai % abCols, ar = Math.floor(ai / abCols);
      var aL = ab0[0] + ac * (pageW + spacing), aT = ab0[1] - ar * (pageH + spacing);
      var nab = doc.artboards.add([aL, aT, aL + pageW, aT - pageH]);
      nab.name = "Page " + (ai + 1);
    }

    var photoLayer = doc.layers[0];
    photoLayer.name = "PrintData";
    var markLayer = null, cutSpot = null, black = null;
    if (opt.marks === MARK_CUT) {
      markLayer = doc.layers.add();
      markLayer.name = "KissCut";
      cutSpot = _ensureCutContour(doc);
    } else if (opt.marks === MARK_TRIM) {
      markLayer = doc.layers.add();
      markLayer.name = "Marks";
      black = new RGBColor();
      black.red = 0; black.green = 0; black.blue = 0;
    }

    // 사진 놓기 — 같은 줄·같은 칸 방향은 처음 놓은 것을 복제해 옮긴다.
    var stats = [], cache = {}, failed = {}, i;
    for (i = 0; i < opt.entries.length; i++) stats.push({ req: 0, fill: 0, ppi: null, px: null });
    var placedTotal = 0, fillTotal = 0, pageLog = [];
    for (var pg = 0; pg < nPages; pg++) {
      var ab = doc.artboards[pg].artboardRect;
      var page = R.pages[pg];
      var off = R.given ? { x: 0, y: 0 } : _pageOffset(page, R.paperW, R.paperH, opt.margin);
      var rects = [], plog = [];
      for (var k = 0; k < page.items.length; k++) {
        var it = page.items[k];
        if (failed[it.e]) continue;
        var slot = {
          left: ab[0] + (off.x + it.x) * MM_TO_PT,
          top: ab[1] - (off.y + it.y) * MM_TO_PT,
          w: it.w * MM_TO_PT, h: it.h * MM_TO_PT
        };
        var key = it.e + (it.rot ? "r" : "n");
        var c = cache[key];
        if (!c) {
          var pr;
          try {
            pr = _placePhoto(photoLayer, opt.entries[it.e].file, slot, bleed, opt.crop);
          } catch (eP) {
            failed[it.e] = (eP && eP.message) ? eP.message : String(eP);
            continue;
          }
          cache[key] = { item: pr.item, slot: slot };
          if (stats[it.e].ppi === null) {
            var px = _imagePixelSize(opt.entries[it.e].file);
            if (px) {
              stats[it.e].px = px;
              stats[it.e].ppi = Math.round(Math.max(px.w, px.h) / (Math.max(pr.dispW, pr.dispH) / 72));
            }
          }
        } else {
          var d = c.item.duplicate(photoLayer, ElementPlacement.PLACEATBEGINNING);
          d.translate(slot.left - c.slot.left, slot.top - c.slot.top);
        }
        if (it.fill) { stats[it.e].fill++; fillTotal++; }
        else stats[it.e].req++;
        placedTotal++;
        rects.push({ l: slot.left, t: slot.top, r: slot.left + slot.w, b: slot.top - slot.h });
        plog.push({ e: it.e, x: off.x + it.x, y: off.y + it.y, w: it.w, h: it.h, rot: it.rot, fill: it.fill });
        if (opt.marks === MARK_CUT) _addCutRect(markLayer, slot, cutSpot);
      }
      if (opt.marks === MARK_TRIM) _drawCornerMarks(markLayer, ab, rects, bleed, black);
      pageLog.push(plog);
    }

    if (placedTotal === 0) {
      doc.close(SaveOptions.DONOTSAVECHANGES);
      var fl = [];
      for (var fk in failed) fl.push(opt.entries[fk].name + " — " + failed[fk]);
      _fail("사진을 하나도 못 놓았어요.\n\n" + fl.join("\n"));
      return;
    }

    doc.selection = null;
    try { app.executeMenuCommand("fitall"); } catch (eFit) {}

    // 완료 메시지
    var lines = [], lowPpi = [], failLines = [];
    for (i = 0; i < opt.entries.length; i++) {
      var en = opt.entries[i], s = stats[i];
      if (failed[i]) { failLines.push(en.name + " — " + failed[i]); continue; }
      if (lines.length < MSG_MAX_ROWS) {
        lines.push(en.name + "  " + _sizeLabel(en) + " — " + s.req + "장" + (s.fill ? (" + 채움 " + s.fill + "장") : ""));
      }
      if (s.ppi !== null && s.ppi < LOW_PPI) {
        lowPpi.push(en.name + " " + _sizeLabel(en) + " — " + s.ppi + " ppi (" + s.px.w + "×" + s.px.h + "px)");
      }
    }
    if (opt.entries.length - failLines.length > MSG_MAX_ROWS) {
      lines.push("… 외 " + (opt.entries.length - failLines.length - MSG_MAX_ROWS) + "줄");
    }
    // 보드에서 만들 때: .ai 저장 → 칼선 끄고 PDF 저장 → 닫기. 저장이 안 되면 문서를 열어 둔 채 알린다.
    var docName = doc.name, saved = null, saveErr = "";
    if (opt.out) {
      try {
        saved = _saveOut(doc, opt.out);
      } catch (eSave) {
        saveErr = (eSave && eSave.message) ? eSave.message : String(eSave);
      }
    }
    var tail = "\n\n문서는 저장하지 않았어요. 사진은 링크라 사진 파일을 옮기면 안 돼요.";
    if (saved) {
      tail = "\n\nPDF 로 저장했어요 — 주문 보드가 Acrobat 으로 열어요. 인쇄는 PDF 에서.\n" + saved.pdf.fsName +
             "\n(.ai 도 같은 폴더에 — 사진은 링크라 사진 파일을 옮기면 안 돼요)" +
             (saved.closed ? "" : "\n⚠ 문서를 닫지 못했어요 — 지금 열린 문서는 PDF 를 가리켜요. ⌘S 하지 말고 닫아 주세요.");
    } else if (opt.out) {
      tail = "\n\n⚠ 저장하지 못했어요 (" + saveErr + ") — 문서는 열어 두었어요. 직접 저장해 주세요.";
    }
    var msg = "완료 — 대지 " + nPages + "장 (용지 " + (R.paperLand ? "가로" : "세로") + ") · 사진 " + placedTotal + "칸" +
      (fillTotal ? (" (채움 " + fillTotal + "칸)") : "") +
      (bleedMm > 0 ? (" · 블리드 " + _fmt(bleedMm) + "mm") : "") + "\n\n" + lines.join("\n") + tail;
    if (lowPpi.length) msg += "\n\n⚠ 해상도가 낮아 흐릴 수 있어요 (" + LOW_PPI + " ppi 미만):\n" + lowPpi.join("\n");
    if (failLines.length) msg += "\n\n⚠ 못 놓은 사진 (그 자리는 비어 있어요):\n" + failLines.join("\n");
    if (opt.skipped > 0) msg += "\n\n⚠ HEIC " + opt.skipped + "장은 뺐어요 — JPG 로 바꿔서 넣어 주세요.";

    if (testConfig) {
      testConfig.result = {
        pages: nPages, paperLand: R.paperLand, paperW: R.paperW, paperH: R.paperH,
        placed: placedTotal, filled: fillTotal, bleedMm: bleedMm,
        stats: stats, pageLog: pageLog, lowPpi: lowPpi, failed: failLines, docName: docName,
        saved: saved ? { ai: saved.ai.fsName, pdf: saved.pdf.fsName, closed: saved.closed } : null, saveError: saveErr
      };
    }
    _note(msg);
  }

  // 보드에서 만들 때의 저장. .ai 를 먼저 저장하고(칼선 켜짐 — Summa 로 보낼 파일), 칼선 레이어를 끈 채 PDF 로 저장한 뒤
  // 닫는다 — PDF 로 saveAs 하면 문서가 PDF 를 가리키게 되므로 열어 두면 다음 ⌘S 가 PDF 를 덮는다.
  // 닫는 것은 이 스크립트가 documents.add 로 만든 문서뿐이다.
  function _saveOut(doc, out) {
    var ai = new File(out.ai), pdf = new File(out.pdf);
    if (!ai.parent.exists && !ai.parent.create()) throw new Error("폴더를 못 만들었어요: " + ai.parent.fsName);
    // .ai 저장 옵션은 시트 스크립트(range·mixed _saveAi)와 같다 — PDF 호환을 끄면 사진이 링크로만 남아 가볍다
    // (켜 두면 사진 6장 Letter 2장이 105MB 였다, 2026-12-04).
    var aio = new IllustratorSaveOptions();
    aio.compatibility = Compatibility.ILLUSTRATOR24;
    aio.pdfCompatible = false;
    aio.embedICCProfile = true;
    doc.saveAs(ai, aio);
    for (var i = 0; i < doc.layers.length; i++) {
      if (doc.layers[i].name === CUT_LAYER) {
        doc.layers[i].printable = false;
        doc.layers[i].visible = false;
      }
    }
    var po = new PDFSaveOptions();
    po.pDFPreset = PDF_PRESET;
    doc.saveAs(pdf, po);
    // 닫기 전에 이 핸들이 방금 PDF 로 저장한 문서인지 본다 — 운영자는 저장 안 한 자기 문서를 열어 둔 채 쓴다
    // (app.open 이 엉뚱한 핸들을 준 적이 있다, 2026-11-05). 아니면 닫지 않는다.
    var same = false;
    // 한글 경로는 fullName 이 디스크 그대로 NFD 로 온다 — 둘 다 NFC 로 맞춰 비교 (2026-12-05 실측, 예전엔 === 가 false 라 안 닫혔다).
    try { same = (_nfcHangul(String(doc.fullName.fsName)) === _nfcHangul(String(pdf.fsName))); } catch (eName) { same = false; }
    if (same) doc.close(SaveOptions.DONOTSAVECHANGES);
    return { ai: ai, pdf: pdf, closed: same };
  }

  function _placePhoto(layer, file, slot, bleed, crop) {
    var p = layer.placedItems.add();
    try {
      p.file = file;
    } catch (eFile) {
      try { p.remove(); } catch (eRm) {}
      throw new Error("Illustrator 가 이 파일을 못 열어요");
    }
    var b = p.geometricBounds;
    var pw = b[2] - b[0], ph = b[1] - b[3];

    // 칸과 사진 방향이 다르면 90° 돌린다 (정사각 칸·정사각 사진은 그대로).
    var slotLand = slot.w > slot.h + 0.5, slotPort = slot.h > slot.w + 0.5;
    var photoLand = pw > ph + 0.5, photoPort = ph > pw + 0.5;
    var rotated = false;
    if ((slotLand && photoPort) || (slotPort && photoLand)) {
      p.rotate(90);
      rotated = true;
      b = p.geometricBounds;
      pw = b[2] - b[0]; ph = b[1] - b[3];
    }

    var tw = slot.w + 2 * bleed, th = slot.h + 2 * bleed;
    var s;
    if (crop) s = Math.max(tw / pw, th / ph);
    else s = Math.min(tw / pw, th / ph);
    p.resize(s * 100, s * 100);
    b = p.geometricBounds;
    pw = b[2] - b[0]; ph = b[1] - b[3];

    var cx = slot.left + slot.w / 2, cy = slot.top - slot.h / 2;
    p.position = [cx - pw / 2, cy + ph / 2];

    var item = p;
    if (crop) {
      var g = layer.groupItems.add();
      p.move(g, ElementPlacement.PLACEATEND);
      var clip = g.pathItems.rectangle(slot.top + bleed, slot.left - bleed, tw, th);
      clip.move(g, ElementPlacement.PLACEATBEGINNING);
      clip.filled = false;
      clip.stroked = false;
      g.clipped = true;
      item = g;
    }
    return { item: item, dispW: pw, dispH: ph, rotated: rotated };
  }

  // 재단 표시 — 칸 네 모서리에서 변을 따라 바깥으로 짧은 선. 다른 사진(블리드 포함)이나 용지 끝에 닿기 전에
  // 멈추고, 너무 짧아지면 안 그린다 → 사진 위에는 절대 안 그려진다. rects = 자르는 선(pt, 문서 좌표, t > b).
  function _drawCornerMarks(layer, ab, rects, bleed, color) {
    var off = bleed + TRIM_MARK_OFFSET_MM * MM_TO_PT;
    var len = TRIM_MARK_LEN_MM * MM_TO_PT;
    var minLen = TRIM_MARK_MIN_MM * MM_TO_PT;
    var clr = MARK_CLEAR_MM * MM_TO_PT;
    var obs = [], i;
    for (i = 0; i < rects.length; i++) {
      obs.push({ l: rects[i].l - bleed - clr, t: rects[i].t + bleed + clr, r: rects[i].r + bleed + clr, b: rects[i].b - bleed - clr });
    }
    for (i = 0; i < rects.length; i++) {
      var R = rects[i];
      var rays = [
        [R.l - off, R.t, -1, 0], [R.l, R.t + off, 0, 1],
        [R.r + off, R.t, 1, 0], [R.r, R.t + off, 0, 1],
        [R.l - off, R.b, -1, 0], [R.l, R.b - off, 0, -1],
        [R.r + off, R.b, 1, 0], [R.r, R.b - off, 0, -1]
      ];
      for (var k = 0; k < rays.length; k++) {
        var x0 = rays[k][0], y0 = rays[k][1], dx = rays[k][2], dy = rays[k][3];
        var lim = _rayLimit(x0, y0, dx, dy, len, obs, i, ab);
        if (lim < minLen) continue;
        _line(layer, x0, y0, x0 + dx * lim, y0 + dy * lim, color);
      }
    }
  }

  // (x0,y0) 에서 (dx,dy) 쪽으로 갈 수 있는 길이 — 용지 끝·다른 칸 블리드까지. 시작점이 막혀 있으면 0.
  function _rayLimit(x0, y0, dx, dy, len, obs, self, ab) {
    var lim = len, edge;
    if (dx < 0) edge = x0 - ab[0];
    else if (dx > 0) edge = ab[2] - x0;
    else if (dy > 0) edge = ab[1] - y0;
    else edge = y0 - ab[3];
    if (edge < lim) lim = edge;
    for (var i = 0; i < obs.length; i++) {
      if (i === self) continue;
      var o = obs[i], d;
      if (dx !== 0) {
        if (y0 < o.b || y0 > o.t) continue;
        if (dx > 0) {
          if (o.r < x0) continue;
          d = o.l - x0;
        } else {
          if (o.l > x0) continue;
          d = x0 - o.r;
        }
      } else {
        if (x0 < o.l || x0 > o.r) continue;
        if (dy > 0) {
          if (o.t < y0) continue;
          d = o.b - y0;
        } else {
          if (o.b > y0) continue;
          d = y0 - o.t;
        }
      }
      if (d < 0) d = 0;
      if (d < lim) lim = d;
    }
    return lim;
  }

  function _line(layer, x1, y1, x2, y2, color) {
    var l = layer.pathItems.add();
    l.setEntirePath([[x1, y1], [x2, y2]]);
    l.filled = false;
    l.stroked = true;
    l.strokeColor = color;
    l.strokeWidth = TRIM_MARK_STROKE_PT;
  }

  function _addCutRect(layer, slot, cutSpot) {
    var r = layer.pathItems.rectangle(slot.top, slot.left, slot.w, slot.h);
    r.filled = false;
    r.stroked = true;
    r.strokeColor = cutSpot;
    r.strokeWidth = CUT_STROKE_PT;
  }

  // CutContour — Everstory_mixed.jsx 규약 (M=100 SPOT).
  function _ensureCutContour(doc) {
    var spot;
    try {
      spot = doc.spots.getByName("CutContour");
    } catch (e) {
      spot = doc.spots.add();
      spot.name = "CutContour";
      spot.colorType = ColorModel.SPOT;
      var cmyk = new CMYKColor();
      cmyk.cyan = 0; cmyk.magenta = 100; cmyk.yellow = 0; cmyk.black = 0;
      spot.color = cmyk;
    }
    var sc = new SpotColor();
    sc.spot = spot;
    sc.tint = 100;
    return sc;
  }


  // ═══════════════════════════════════════════════════════
  //  사진 픽셀 수 (헤더만 읽음 — 해상도 경고용, 모르면 null)
  // ═══════════════════════════════════════════════════════
  function _imagePixelSize(f) {
    var name = f.name.toLowerCase();
    var res = null;
    try {
      f.encoding = "BINARY";
      if (!f.open("r")) return null;
      if (/\.png$/.test(name)) {
        f.seek(16);
        var s = f.read(8);
        res = { w: _be32(s, 0), h: _be32(s, 4) };
      } else if (/\.psd$/.test(name)) {
        f.seek(14);
        var s2 = f.read(8);
        res = { h: _be32(s2, 0), w: _be32(s2, 4) };
      } else if (/\.jpe?g$/.test(name)) {
        res = _jpegSize(f);
      }
      f.close();
    } catch (e) {
      try { f.close(); } catch (e2) {}
      return null;
    }
    if (res && res.w > 0 && res.h > 0) return res;
    return null;
  }

  function _be32(s, o) {
    return ((s.charCodeAt(o) * 16777216) + (s.charCodeAt(o + 1) << 16) +
            (s.charCodeAt(o + 2) << 8) + s.charCodeAt(o + 3));
  }

  function _jpegSize(f) {
    f.seek(0);
    var soi = f.read(2);
    if (soi.length < 2 || soi.charCodeAt(0) !== 0xFF || soi.charCodeAt(1) !== 0xD8) return null;
    var pos = 2, len = f.length;
    while (pos + 4 <= len) {
      f.seek(pos);
      var h = f.read(4);
      if (h.length < 4 || h.charCodeAt(0) !== 0xFF) return null;
      var m = h.charCodeAt(1);
      if (m === 0xFF) { pos += 1; continue; }
      if (m === 0x01 || (m >= 0xD0 && m <= 0xD8)) { pos += 2; continue; }
      if (m === 0xD9 || m === 0xDA) return null;
      var segLen = (h.charCodeAt(2) << 8) | h.charCodeAt(3);
      if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
        var sof = f.read(5);   // 정밀도 1 · 높이 2 · 너비 2
        return { h: (sof.charCodeAt(1) << 8) | sof.charCodeAt(2), w: (sof.charCodeAt(3) << 8) | sof.charCodeAt(4) };
      }
      pos += 2 + segLen;
    }
    return null;
  }


  // ═══════════════════════════════════════════════════════
  //  대화창
  // ═══════════════════════════════════════════════════════
  function _showDialog() {
    var rows = [];          // { file, name, w, h (mm), unit (0 inch · 1 mm), count }
    var skipped = 0;
    var dlg = new Window("dialog", SCRIPT_TITLE);
    dlg.orientation = "column";
    dlg.alignChildren = "fill";

    // 사진 목록
    var pPhotos = dlg.add("panel", undefined, "사진 — 줄마다 크기 · 장수");
    pPhotos.orientation = "column";
    pPhotos.alignChildren = "fill";
    var gBtns = pPhotos.add("group");
    var bFiles = gBtns.add("button", undefined, "파일 추가…");
    var bFolder = gBtns.add("button", undefined, "폴더 추가…");
    var bDup = gBtns.add("button", undefined, "고른 줄 한 줄 더");
    var bRemove = gBtns.add("button", undefined, "고른 줄 빼기");
    var bAll = gBtns.add("button", undefined, "전부 고르기");
    var lb = pPhotos.add("listbox", undefined, [], {
      multiselect: true, numberOfColumns: 3, showHeaders: true,
      columnTitles: ["사진", "크기", "장수"], columnWidths: [320, 150, 60]
    });
    lb.preferredSize = [560, 200];
    var gEdit = pPhotos.add("group");
    gEdit.alignChildren = "center";
    var tEdit = gEdit.add("statictext", undefined, "새 사진 기본 →");
    tEdit.characters = 12;
    var ddPhoto = gEdit.add("dropdownlist", undefined, _labels(PHOTO_PRESETS));
    gEdit.add("statictext", undefined, "가로");
    var ePW = gEdit.add("edittext", undefined, "");
    ePW.characters = 5;
    gEdit.add("statictext", undefined, "세로");
    var ePH = gEdit.add("edittext", undefined, "");
    ePH.characters = 5;
    var ddUnit = gEdit.add("dropdownlist", undefined, ["inch", "mm"]);
    ddUnit.selection = 0;
    gEdit.add("statictext", undefined, "장수");
    var eCount = gEdit.add("edittext", undefined, "1");
    eCount.characters = 3;

    // 용지
    var pPaper = dlg.add("panel", undefined, "용지 (mm)");
    pPaper.orientation = "row";
    pPaper.alignChildren = "center";
    var ddPaper = pPaper.add("dropdownlist", undefined, _labels(PAPER_PRESETS));
    pPaper.add("statictext", undefined, "가로");
    var eAW = pPaper.add("edittext", undefined, "");
    eAW.characters = 6;
    pPaper.add("statictext", undefined, "세로");
    var eAH = pPaper.add("edittext", undefined, "");
    eAH.characters = 6;
    var ddOrient = pPaper.add("dropdownlist", undefined, ORIENT_LABELS);
    ddOrient.selection = 0;

    // 배치
    var pLay = dlg.add("panel", undefined, "배치");
    pLay.orientation = "column";
    pLay.alignChildren = "left";
    var cbFill = pLay.add("checkbox", undefined, "빈 곳 채우기 — 장수만큼 놓고 남는 자리를 고른 사진으로 돌아가며 채움");
    cbFill.value = DEF_FILL_PAGE;
    var row1 = pLay.add("group");
    row1.add("statictext", undefined, "여백 mm");
    var eMargin = row1.add("edittext", undefined, String(DEF_MARGIN_MM));
    eMargin.characters = 4;
    row1.add("statictext", undefined, "간격 mm");
    var eGap = row1.add("edittext", undefined, String(DEF_GAP_MM));
    eGap.characters = 4;
    row1.add("statictext", undefined, "블리드 mm");
    var eBleed = row1.add("edittext", undefined, String(DEF_BLEED_MM));
    eBleed.characters = 4;
    var row2 = pLay.add("group");
    row2.add("statictext", undefined, "맞추기");
    var ddCrop = row2.add("dropdownlist", undefined, CROP_LABELS);
    ddCrop.selection = 0;
    row2.add("statictext", undefined, "자르기 표시");
    var ddMarks = row2.add("dropdownlist", undefined, MARK_LABELS);
    ddMarks.selection = MARK_TRIM;

    var tInfo = dlg.add("statictext", undefined, "", { multiline: true });
    tInfo.preferredSize = [560, 36];

    var bRow = dlg.add("group");
    bRow.alignment = "right";
    var bCancel = bRow.add("button", undefined, "취소", { name: "cancel" });
    var bOk = bRow.add("button", undefined, "만들기", { name: "ok" });

    // ScriptUI 는 selection 을 코드로 바꿔도 onChange 를 부른다 — 코드가 값을 넣는 동안엔 busy.
    var busy = false;
    var unitIdx = 0;        // 편집 칸 숫자가 지금 어느 단위인지 (단위 바꿀 때 환산 기준)

    function sizeText(r) {
      if (r.unit === 0) return _fmt(r.w / IN_TO_MM) + " × " + _fmt(r.h / IN_TO_MM) + "″";
      return _fmt(r.w) + " × " + _fmt(r.h) + "mm";
    }
    function addItem(r) {
      var it = lb.add("item", r.name);
      it.subItems[0].text = sizeText(r);
      it.subItems[1].text = String(r.count);
    }
    function refreshRow(i) {
      lb.items[i].subItems[0].text = sizeText(rows[i]);
      lb.items[i].subItems[1].text = String(rows[i].count);
    }
    function rebuild(selIdx) {
      busy = true;
      lb.removeAll();
      for (var i = 0; i < rows.length; i++) addItem(rows[i]);
      for (var j = 0; j < selIdx.length; j++) {
        if (selIdx[j] < lb.items.length) lb.items[selIdx[j]].selected = true;
      }
      busy = false;
      onSelect();
    }
    function selected() {
      var s = lb.selection, out = [];
      if (!s) return out;
      if (!(s instanceof Array)) s = [s];
      for (var i = 0; i < s.length; i++) out.push(s[i].index);
      out.sort(function (a, b) { return a - b; });
      return out;
    }
    function editorValues() {
      var k = (ddUnit.selection.index === 0) ? IN_TO_MM : 1;
      return {
        w: _num(ePW.text) * k, h: _num(ePH.text) * k,
        unit: ddUnit.selection.index, count: Math.floor(_num(eCount.text))
      };
    }
    function presetIndexFor(r) {
      for (var i = 0; i < PHOTO_PRESETS.length - 1; i++) {
        var p = PHOTO_PRESETS[i], mm = _presetMm(p);
        if (p.unit === r.unit && Math.abs(mm.w - r.w) < 0.05 && Math.abs(mm.h - r.h) < 0.05) return i;
      }
      return PHOTO_PRESETS.length - 1;
    }
    function loadEditor(r) {
      busy = true;
      if (r.unit === 0) {
        ePW.text = _fmt(r.w / IN_TO_MM);
        ePH.text = _fmt(r.h / IN_TO_MM);
      } else {
        ePW.text = _fmt(r.w);
        ePH.text = _fmt(r.h);
      }
      ddUnit.selection = r.unit;
      unitIdx = r.unit;
      eCount.text = String(r.count);
      ddPhoto.selection = presetIndexFor(r);
      busy = false;
    }
    function onSelect() {
      if (busy) return;
      var sel = selected();
      if (sel.length) {
        tEdit.text = "고른 줄 " + sel.length + "개 →";
        loadEditor(rows[sel[0]]);
      } else {
        tEdit.text = "새 사진 기본 →";
      }
      update();
    }
    // 크기·장수 칸을 바꾸면 고른 줄 전부에 바로 넣는다.
    function applySize() {
      if (busy) return;
      var v = editorValues(), sel = selected();
      if (v.w > 0 && v.h > 0) {
        for (var i = 0; i < sel.length; i++) {
          rows[sel[i]].w = v.w;
          rows[sel[i]].h = v.h;
          rows[sel[i]].unit = v.unit;
          refreshRow(sel[i]);
        }
      }
      update();
    }
    function applyCount() {
      if (busy) return;
      var v = editorValues(), sel = selected();
      if (v.count >= 1) {
        for (var i = 0; i < sel.length; i++) {
          rows[sel[i]].count = v.count;
          refreshRow(sel[i]);
        }
      }
      update();
    }
    function applyPhotoPreset() {
      var p = PHOTO_PRESETS[ddPhoto.selection.index];
      if (!p.w) return;
      busy = true;
      ePW.text = _fmt(p.w);
      ePH.text = _fmt(p.h);
      ddUnit.selection = p.unit;
      unitIdx = p.unit;
      busy = false;
    }
    function applyPaperPreset() {
      var p = PAPER_PRESETS[ddPaper.selection.index];
      if (!p.w) return;
      busy = true;
      eAW.text = _fmt(p.w);
      eAH.text = _fmt(p.h);
      busy = false;
    }
    // 단위를 바꾸면 숫자를 환산하고, 고른 줄은 크기는 그대로 둔 채 표시 단위만 바꾼다.
    function onUnitChange() {
      if (busy) return;
      var to = ddUnit.selection.index;
      if (to === unitIdx) return;
      var k = (to === 1) ? IN_TO_MM : (1 / IN_TO_MM);
      var w = _num(ePW.text), h = _num(ePH.text);
      busy = true;
      if (w > 0) ePW.text = _fmt(w * k);
      if (h > 0) ePH.text = _fmt(h * k);
      busy = false;
      unitIdx = to;
      var sel = selected();
      for (var i = 0; i < sel.length; i++) {
        rows[sel[i]].unit = to;
        refreshRow(sel[i]);
      }
      update();
    }
    function readOpts() {
      return {
        entries: rows, skipped: skipped,
        paperW: _num(eAW.text), paperH: _num(eAH.text),
        orient: ddOrient.selection.index,
        margin: _num(eMargin.text), gap: _num(eGap.text),
        crop: ddCrop.selection.index === 0,
        bleed: _num(eBleed.text),
        marks: ddMarks.selection.index,
        fillPage: cbFill.value
      };
    }
    function problem(o) {
      if (!(o.paperW > 0 && o.paperH > 0)) return "용지 크기를 넣어 주세요";
      if (!(o.margin >= 0 && o.gap >= 0 && o.bleed >= 0)) return "여백·간격·블리드는 0 이상이에요";
      if (!o.entries.length) return "사진을 추가해 주세요";
      return "";
    }
    function update() {
      var o = readOpts();
      var pr = problem(o);
      if (pr) { tInfo.text = pr; return; }
      var R = _packAll(o.entries, o);
      if (!R.ok) {
        tInfo.text = R.reason + ((R.entry !== undefined) ? (" — " + o.entries[R.entry].name) : "");
        return;
      }
      var n = 0, f = 0;
      for (var i = 0; i < R.pages.length; i++) {
        for (var k = 0; k < R.pages[i].items.length; k++) {
          n++;
          if (R.pages[i].items[k].fill) f++;
        }
      }
      tInfo.text = "대지 " + R.pages.length + "장 (용지 " + (R.paperLand ? "가로" : "세로") + ") · 사진 " + n + "칸" +
        (f ? (" (채움 " + f + "칸)") : "") + " · 목록 " + o.entries.length + "줄";
    }
    function addFiles(list) {
      var r = _filterPhotos(list);
      skipped += r.skipped;
      var v = editorValues(), first = rows.length, sel = [];
      if (!(v.w > 0 && v.h > 0)) {
        var dm = _presetMm(PHOTO_PRESETS[PHOTO_PRESET_DEFAULT]);
        v.w = dm.w;
        v.h = dm.h;
        v.unit = PHOTO_PRESETS[PHOTO_PRESET_DEFAULT].unit;
      }
      if (!(v.count >= 1)) v.count = 1;
      for (var i = 0; i < r.files.length; i++) {
        rows.push({ file: r.files[i], name: _displayName(r.files[i]), w: v.w, h: v.h, unit: v.unit, count: v.count });
        sel.push(first + i);
      }
      rebuild(sel);   // 새로 넣은 줄을 골라 둔다 — 바로 크기를 정할 수 있게
      if (r.skipped) tInfo.text = "HEIC " + r.skipped + "장은 뺐어요 (Illustrator 가 못 넣음) · " + tInfo.text;
    }

    bFiles.onClick = function () {
      var picked = File.openDialog("사진 고르기 (여러 장 가능)", function (f) {
        return (f instanceof Folder) || PHOTO_EXT_RE.test(f.name) || SKIP_EXT_RE.test(f.name);
      }, true);
      if (!picked) return;
      if (!(picked instanceof Array)) picked = [picked];
      addFiles(picked);
    };
    bFolder.onClick = function () {
      var fd = Folder.selectDialog("사진 폴더 고르기");
      if (!fd) return;
      addFiles(fd.getFiles(function (f) { return f instanceof File; }));
    };
    bDup.onClick = function () {
      var sel = selected();
      if (!sel.length) return;
      var newSel = [];
      for (var i = sel.length - 1; i >= 0; i--) {
        var r = rows[sel[i]];
        rows.splice(sel[i] + 1, 0, { file: r.file, name: r.name, w: r.w, h: r.h, unit: r.unit, count: r.count });
      }
      // 끼워 넣은 줄 위치 = 원래 위치 + (앞에 끼운 개수) + 1
      for (var j = 0; j < sel.length; j++) newSel.push(sel[j] + j + 1);
      rebuild(newSel);
    };
    bRemove.onClick = function () {
      var sel = selected();
      for (var i = sel.length - 1; i >= 0; i--) rows.splice(sel[i], 1);
      rebuild([]);
    };
    bAll.onClick = function () {
      var all = [];
      for (var i = 0; i < rows.length; i++) all.push(i);
      rebuild(all);
    };
    lb.onChange = onSelect;
    ddPhoto.onChange = function () {
      if (busy) return;
      applyPhotoPreset();
      applySize();
    };
    function toCustomPhoto() {
      if (busy) return;
      if (ddPhoto.selection.index !== PHOTO_PRESETS.length - 1) {
        busy = true;
        ddPhoto.selection = PHOTO_PRESETS.length - 1;
        busy = false;
      }
      applySize();
    }
    ePW.onChanging = toCustomPhoto;
    ePH.onChanging = toCustomPhoto;
    ddUnit.onChange = onUnitChange;
    eCount.onChanging = applyCount;
    ddPaper.onChange = function () { if (busy) return; applyPaperPreset(); update(); };
    function toCustomPaper() {
      if (busy) return;
      if (ddPaper.selection.index !== PAPER_PRESETS.length - 1) {
        busy = true;
        ddPaper.selection = PAPER_PRESETS.length - 1;
        busy = false;
      }
      update();
    }
    eAW.onChanging = toCustomPaper;
    eAH.onChanging = toCustomPaper;
    ddOrient.onChange = update;
    cbFill.onClick = update;
    eMargin.onChanging = update;
    eGap.onChanging = update;
    eBleed.onChanging = update;
    ddCrop.onChange = update;

    bOk.onClick = function () {
      var o = readOpts();
      var pr = problem(o);
      if (pr) { alert(pr); return; }
      var R = _packAll(o.entries, o);
      if (!R.ok) { alert(R.reason); return; }
      dlg.close(1);
    };
    bCancel.onClick = function () { dlg.close(2); };

    busy = true;
    ddPhoto.selection = PHOTO_PRESET_DEFAULT;
    ddPaper.selection = PAPER_PRESET_DEFAULT;
    busy = false;
    applyPhotoPreset();
    applyPaperPreset();
    update();

    if (testConfig && testConfig.dialogProbe) {
      testConfig.dialogProbe({
        dlg: dlg, rows: rows, lb: lb, tEdit: tEdit, ddPhoto: ddPhoto, ePW: ePW, ePH: ePH, ddUnit: ddUnit,
        eCount: eCount, ddPaper: ddPaper, eAW: eAW, eAH: eAH, ddOrient: ddOrient, cbFill: cbFill,
        tInfo: tInfo, addFiles: addFiles, bDup: bDup, bRemove: bRemove, bAll: bAll, readOpts: readOpts
      });
      return null;
    }
    if (dlg.show() !== 1) return null;
    return readOpts();
  }

  function _optsFromTest(t) {
    var entries = [], skipped = 0, i;
    var src = t.entries || [];
    for (i = 0; i < src.length; i++) {
      var f = new File(src[i].file);
      if (SKIP_EXT_RE.test(f.name)) { skipped++; continue; }
      var k = (src[i].unit === "mm") ? 1 : IN_TO_MM;
      entries.push({
        file: f, name: _displayName(f), w: src[i].w * k, h: src[i].h * k,
        unit: (src[i].unit === "mm") ? 1 : 0, count: src[i].count || 1
      });
    }
    return {
      entries: entries, skipped: skipped,
      paperW: t.paperW, paperH: t.paperH,
      orient: (t.orient === undefined) ? 0 : t.orient,
      margin: (t.margin === undefined) ? DEF_MARGIN_MM : t.margin,
      gap: (t.gap === undefined) ? DEF_GAP_MM : t.gap,
      crop: (t.crop === undefined) ? true : t.crop,
      bleed: (t.bleed === undefined) ? DEF_BLEED_MM : t.bleed,
      marks: (t.marks === undefined) ? MARK_TRIM : t.marks,
      fillPage: (t.fillPage === undefined) ? DEF_FILL_PAGE : t.fillPage
    };
  }

  // 주문 보드 `사진 인화` 화면이 넘긴 값 → opt. 값 검사는 보드(photoprint_board.build_launch)가 이미 했다.
  // 줄(rows) = 사진 하나 · 크기 하나 (같은 사진 다른 크기는 줄이 둘). 칸이 줄의 가로·세로와 다르면 90° 놓인 칸이다
  // (같은 줄·같은 방향 칸은 처음 놓은 것을 복제한다 — _build 의 cache 키).
  function _optsFromLaunch(L) {
    var entries = [], i, k;
    var rows = L.rows || [];
    for (i = 0; i < rows.length; i++) {
      var f = new File(String(rows[i].file));
      entries.push({
        file: f, name: rows[i].name ? String(rows[i].name) : _displayName(f),
        w: Number(rows[i].w), h: Number(rows[i].h), unit: (rows[i].unit === 1) ? 1 : 0, count: 0
      });
    }
    var pages = [], src = L.pages || [];
    for (i = 0; i < src.length; i++) {
      var items = [];
      for (k = 0; k < src[i].length; k++) {
        var it = src[i][k], en = entries[it.e];
        items.push({
          e: it.e, x: Number(it.x), y: Number(it.y), w: Number(it.w), h: Number(it.h),
          rot: Math.abs(Number(it.w) - en.w) > 0.01, fill: false
        });
      }
      pages.push({ items: items });
    }
    return {
      entries: entries, skipped: 0,
      paperW: Number(L.paperW), paperH: Number(L.paperH), orient: L.land ? 2 : 1,
      margin: Number(L.margin), gap: Number(L.gap), crop: !!L.crop, bleed: Number(L.bleed) || 0,
      marks: (L.marks === MARK_CUT || L.marks === MARK_NONE) ? L.marks : MARK_TRIM, fillPage: false,
      layout: { ok: true, given: true, pages: pages, area: 0,
                paperW: Number(L.paperW), paperH: Number(L.paperH), paperLand: !!L.land },
      out: L.out ? { ai: String(L.out.ai), pdf: String(L.out.pdf) } : null
    };
  }


  // ═══════════════════════════════════════════════════════
  //  작은 도구들
  // ═══════════════════════════════════════════════════════
  function _filterPhotos(list) {
    var files = [], skipped = 0;
    for (var i = 0; i < list.length; i++) {
      var f = list[i];
      if (!(f instanceof File)) continue;
      if (SKIP_EXT_RE.test(f.name)) { skipped++; continue; }
      if (PHOTO_EXT_RE.test(f.name)) files.push(f);
    }
    files.sort(function (a, b) {
      var x = _displayName(a).toLowerCase(), y = _displayName(b).toLowerCase();
      if (x < y) return -1;
      if (x > y) return 1;
      return 0;
    });
    return { files: files, skipped: skipped };
  }

  function _sizeLabel(en) {
    if (en.unit === 0) return _fmt(en.w / IN_TO_MM) + "×" + _fmt(en.h / IN_TO_MM) + "″";
    return _fmt(en.w) + "×" + _fmt(en.h) + "mm";
  }

  function _presetMm(p) {
    var k = (p.unit === 1) ? 1 : IN_TO_MM;
    return { w: p.w * k, h: p.h * k };
  }

  function _labels(presets) {
    var out = [];
    for (var i = 0; i < presets.length; i++) out.push(presets[i].label);
    return out;
  }

  function _num(s) {
    var v = parseFloat(String(s).replace(",", "."));
    return isNaN(v) ? NaN : v;
  }

  function _fmt(v) {
    return String(Math.round(v * 100) / 100);
  }

  // File.name 은 퍼센트 인코딩된 NFD — 둘 다 풀어야 한글이 안 깨진다.
  function _displayName(f) {
    var s = f.name;
    try { s = decodeURI(s); } catch (e) {}
    return _nfcHangul(s);
  }

  function _nfcHangul(s) {
    if (!s) return s;
    var out = "", i = 0;
    while (i < s.length) {
      var L = s.charCodeAt(i);
      if (L >= 0x1100 && L <= 0x1112 && i + 1 < s.length) {
        var V = s.charCodeAt(i + 1);
        if (V >= 0x1161 && V <= 0x1175) {
          var T = 0, step = 2;
          if (i + 2 < s.length) {
            var Tc = s.charCodeAt(i + 2);
            if (Tc >= 0x11A8 && Tc <= 0x11C2) { T = Tc - 0x11A7; step = 3; }
          }
          out += String.fromCharCode(0xAC00 + (L - 0x1100) * 21 * 28 + (V - 0x1161) * 28 + T);
          i += step; continue;
        }
      }
      out += s.charAt(i); i++;
    }
    return out;
  }

  function _fail(m) {
    if (testConfig) { testConfig.lastMessage = "실패: " + m; }
    else { alert(m); }
  }

  function _note(m) {
    if (testConfig) { testConfig.lastMessage = m; }
    else { alert(m); }
  }
})();
