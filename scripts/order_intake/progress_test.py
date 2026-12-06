#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""진행 표시(project_progress / fill_progress / summary_note) 검증. 네트워크 없음.

진행 열은 별도 상태 저장소 없이 **폴더만 보고** 만든다. 그래서 폴더 규약이 조금만
어긋나도 (페어 한쪽만 있음, 대소문자, 한글 NFD) 보드가 조용히 거짓말을 한다.
임시 폴더에 실제 파일을 만들어 그 경계를 고정한다.

  python3 progress_test.py
"""

import importlib.util
import json
import os
import shutil
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))


def _load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, name + ".py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


intake = _load("intake")
webui = _load("webui")

OK = []


def chk(name, cond, extra=""):
    OK.append(bool(cond))
    print(("✅" if cond else "❌") + " " + name + ("   " + str(extra) if extra else ""))


def make_project(root, name, originals=(), cutouts=(), sheets=()):
    d = os.path.join(root, name)
    for sub, files in (("01_original", originals), ("02_cutout", cutouts), ("03_output", sheets)):
        os.makedirs(os.path.join(d, sub))
        for f in files:
            open(os.path.join(d, sub, f), "w").close()
    return d


def pair(base):
    return [base + "_clean.psd", base + "_sil.png"]


root = tempfile.mkdtemp(prefix="everstory_progress_")
try:
    print("\n══ project_progress — 폴더에서 단계를 읽는다 ══")

    # 받기만 함 — 누끼 전
    p = intake.project_progress(make_project(root, "A", originals=["01_BIG_IMG_1.jpg", "02_MED_IMG_2.jpeg"]))
    chk("사진만 있으면 pairs/sheets 0", p == {"originals": 2, "pairs": 0, "sheets": 0}, p)

    # 절반만 누끼
    p = intake.project_progress(make_project(
        root, "B", originals=["01_BIG_a.jpg", "02_MED_b.jpg", "03_SML_c.jpg"],
        cutouts=pair("B_01_BIG")))
    chk("일부만 누끼되면 그만큼만", p["pairs"] == 1 and p["originals"] == 3, p)

    # 페어 한쪽만 있으면 세지 않는다 — Phase B 가 못 쓰는 디자인이다
    p = intake.project_progress(make_project(
        root, "C", originals=["01_a.jpg", "02_b.jpg"],
        cutouts=pair("C_01") + ["C_02_clean.psd"]))
    chk("_sil.png 없는 _clean.psd 는 페어 아님", p["pairs"] == 1, p)
    p = intake.project_progress(make_project(
        root, "C2", originals=["01_a.jpg"], cutouts=["C2_01_sil.png"]))
    chk("_clean.psd 없는 _sil.png 도 페어 아님", p["pairs"] == 0, p)

    # 시트까지 나옴 (다중 시트)
    p = intake.project_progress(make_project(
        root, "D", originals=["01_a.jpg"], cutouts=pair("D_01"),
        sheets=["20260824_101500_PKG_sheet01.ai", "20260824_101500_PKG_sheet02.ai"]))
    chk("시트는 .ai 개수", p == {"originals": 1, "pairs": 1, "sheets": 2}, p)

    # 사진이 전부 유실된 주문 — 셀 것이 없다
    p = intake.project_progress(make_project(root, "E"))
    chk("빈 폴더는 전부 0", p == {"originals": 0, "pairs": 0, "sheets": 0}, p)
    chk("없는 폴더도 터지지 않음",
        intake.project_progress(os.path.join(root, "__nope__")) ==
        {"originals": 0, "pairs": 0, "sheets": 0})

    # 한글 파일명 — macOS listdir 은 NFD 로 준다. 양쪽이 같은 listdir 이라 매칭돼야 한다.
    p = intake.project_progress(make_project(
        root, "F", originals=["01_사진.jpg"], cutouts=pair("로운_01_S")))
    chk("한글 파일명 페어 매칭", p["pairs"] == 1 and p["originals"] == 1, p)

    # 세지 말아야 할 것들
    p = intake.project_progress(make_project(
        root, "G", originals=["01_a.jpg", "메모.txt", ".DS_Store"],
        cutouts=pair("G_01") + ["_cutcache"],
        sheets=["20260824_ALL_sheet01.ai", "note.txt", ".DS_Store"]))
    chk("사진 아닌 파일·점파일 제외", p == {"originals": 1, "pairs": 1, "sheets": 1}, p)

    print("\n══ fill_progress — 표의 두 칸 ══")

    def cells(o, pr, sh):
        r = {}
        webui.fill_progress(r, {"originals": o, "pairs": pr, "sheets": sh})
        return r

    r = cells(3, 0, 0)
    chk("누끼 0/3 = 대기", (r["cutText"], r["cutKind"]) == ("0/3", "wait"), r["cutText"])
    chk("누끼 전이면 시트는 대기 아님", r["sheetKind"] == "none", r["sheetKind"])
    r = cells(3, 3, 0)
    chk("누끼 끝 = ok", (r["cutText"], r["cutKind"]) == ("3/3", "ok"))
    chk("누끼 끝나야 시트 대기", r["sheetKind"] == "wait")
    r = cells(3, 1, 0)
    chk("누끼가 덜 끝났으면 시트는 대기로 안 셈 (한 주문 = 할 일 하나)",
        (r["cutKind"], r["sheetKind"]) == ("wait", "none"), r["sheetKind"])
    r = cells(3, 3, 2)
    chk("시트 나오면 개수 + ok", (r["sheetText"], r["sheetKind"]) == ("2", "ok"))
    r = cells(3, 4, 1)
    chk("페어가 사진보다 많아도 ok (일부러 여러 번 자른 경우)", r["cutKind"] == "ok", r["cutText"])
    r = cells(0, 0, 0)
    chk("사진 0장은 대기가 아니라 '—'",
        (r["cutKind"], r["sheetKind"]) == ("none", "none"), r["cutText"])

    print("\n══ summary_note — 지금 손볼 것 ══")

    def row(kind, o, pr, sh):
        r = {"kind": kind}
        webui.fill_progress(r, {"originals": o, "pairs": pr, "sheets": sh})
        return r

    rows = [row("new", 0, 0, 0), row("done", 5, 0, 0), row("done", 5, 5, 0), row("done", 5, 5, 1)]
    note = webui.summary_note(rows)
    chk("단계별 대기 건수가 다 나온다",
        note == "주문 4건 · 안 받음 1 · 누끼 대기 1 · 시트 대기 1", note)

    # CDN 만료로 사진이 0장인 주문은 영영 못 받는다 — 대기 목록에 상주하면 안 된다.
    lost = [row("lost", 0, 0, 0), row("done", 2, 2, 1)]
    chk("유실 주문은 대기로 안 셈", webui.summary_note(lost) == "주문 2건 · 전부 처리됨",
        webui.summary_note(lost))
    chk("할 일 없으면 그렇게 말함",
        webui.summary_note([row("done", 1, 1, 1)]) == "주문 1건 · 전부 처리됨")

    print("\n══ 합치기 — 02_cutout 누끼를 Photoshop 으로 ══")
    d = make_project(root, "H", originals=["01_SML_a.jpg", "02_SML_b.jpg"],
                     cutouts=pair("H_10_BIG") + pair("H_02_SML") + pair("H_01_SML") + ["H_03_SML_clean.psd"])
    got = [os.path.basename(p) for p in webui.pair_cleans(d)]
    chk("페어 누끼만 번호 순 (한쪽만 있는 03 제외 · 10 은 02 뒤)",
        got == ["H_01_SML_clean.psd", "H_02_SML_clean.psd", "H_10_BIG_clean.psd"], got)
    chk("페어 없으면 빈 목록", webui.pair_cleans(make_project(root, "I", originals=["01_a.jpg"])) == [])

    opened = []
    real_popen, real_app = webui.subprocess.Popen, webui.photoshop_app
    webui.subprocess.Popen = lambda cmd, **kw: opened.append(cmd)
    webui.photoshop_app = lambda: "/Applications/PS.app"
    try:
        webui.STATE.rows = [{"name": "#H", "folderPath": d},
                            {"name": "#I", "folderPath": os.path.join(root, "I")}]
        webui.act_combine("#H")
        chk("합치기 = 페어 누끼 전부를 Photoshop 으로",
            len(opened) == 1 and opened[0][:3] == ["open", "-a", "/Applications/PS.app"]
            and [os.path.basename(p) for p in opened[0][3:]] == got, opened)
        webui.act_combine("#I")
        chk("페어 없는 주문은 안 연다", len(opened) == 1, len(opened))
        webui.act_combine("#없음")
        chk("모르는 주문은 안 연다", len(opened) == 1, len(opened))
    finally:
        webui.subprocess.Popen, webui.photoshop_app = real_popen, real_app
        webui.STATE.rows = []

    print("\n══ Illustrator 실행 대상 — 2026 고정 ══")
    sent = []
    real_popen, real_app, real_dry = webui.subprocess.Popen, webui.ILLUSTRATOR_APP, webui.DRY_LAUNCH_DIR
    webui.subprocess.Popen = lambda cmd, **kw: sent.append(cmd)
    webui.DRY_LAUNCH_DIR = ""
    try:
        webui.ILLUSTRATOR_APP = d                      # 있는 폴더 = 2026 이 깔려 있는 경우
        webui.launch_illustrator("/x/a.jsx", {"folder": "f"})
        chk("2026 이 있으면 경로로 부른다 (id 아님)",
            len(sent) == 1 and sent[0][0] == "osascript" and ('tell application "%s"\n' % d) in sent[0][2]
            and "application id" not in sent[0][2], sent)
        chk("넘기는 값은 그대로", "__EVERSTORY_LAUNCH__" in sent[0][2] and "a.jsx" in sent[0][2], sent)
        webui.ILLUSTRATOR_APP = os.path.join(root, "없는 앱.app")
        webui.launch_illustrator("/x/a.jsx", {"folder": "f"})
        chk("2026 이 없으면 예전처럼 id 로", len(sent) == 2 and 'tell application id "com.adobe.illustrator"\n' in sent[1][2], sent[-1:])
    finally:
        webui.subprocess.Popen, webui.ILLUSTRATOR_APP, webui.DRY_LAUNCH_DIR = real_popen, real_app, real_dry
    chk("고정한 경로 = Illustrator 2026", webui.ILLUSTRATOR_APP == "/Applications/Adobe Illustrator 2026/Adobe Illustrator.app", webui.ILLUSTRATOR_APP)

    print("\n══ progress_label — CLI --list 표기 ══")
    chk("사진 0장은 —", intake.progress_label({"originals": 0, "pairs": 0, "sheets": 0}) == "—")
    chk("시트 전", intake.progress_label({"originals": 3, "pairs": 3, "sheets": 0}) == "누끼 3/3 · 시트 —",
        intake.progress_label({"originals": 3, "pairs": 3, "sheets": 0}))
    chk("시트 후", intake.progress_label({"originals": 3, "pairs": 3, "sheets": 2}) == "누끼 3/3 · 시트 2")

    # ── 마스터 보드 P4 (2026-12-03) — 못 받은 사진 · 발송 · 인쇄/컷 체크 · 새 주문 ──
    import json
    import urllib.error

    print("\n══ 못 받은 사진 — 사라진 것과 잠깐 못 받은 것을 가른다 ══")
    http = lambda code: urllib.error.HTTPError("http://x", code, "x", {}, None)
    chk("404·403·410 = 사라짐", all(intake.download_gone(http(c)) for c in (403, 404, 410)))
    chk("타임아웃·연결 끊김·5xx = 다시 받을 것",
        not intake.download_gone(TimeoutError("timed out")) and not intake.download_gone(urllib.error.URLError("no route"))
        and not intake.download_gone(http(503)))
    chk("받은 사진", intake.photo_state({"file": "01_a.jpg"}) == "ok")
    chk("새 기록: failed 가 붙으면 다시 받을 것", intake.photo_state({"file": None, "unavailable": True, "failed": True, "error": "timed out"}) == "failed")
    chk("새 기록: 사라짐", intake.photo_state({"file": None, "unavailable": True, "failed": False, "error": "HTTP Error 404: Not Found"}) == "gone")
    chk("옛 기록: 오류 글이 404 면 사라짐", intake.photo_state({"file": None, "unavailable": True, "error": "HTTP Error 403: Forbidden"}) == "gone")
    chk("옛 기록: 오류 글이 타임아웃이면 다시 받을 것", intake.photo_state({"file": None, "unavailable": True, "error": "<urlopen error timed out>"}) == "failed")

    def manifest(folder, name, photos):
        d = make_project(root, folder, originals=[q["file"] for q in photos if q.get("file")])
        with open(os.path.join(d, "_order.json"), "w", encoding="utf-8") as f:
            json.dump({"order": {"name": name}, "photos": photos}, f)
        return d

    proj = os.path.join(root, "p4")
    os.makedirs(proj)
    real_root = root
    root = proj
    d_ok = manifest("OK", "#OK", [{"seq": 1, "file": "01_a.jpg"}])
    d_retry = manifest("RETRY", "#RETRY", [{"seq": 1, "file": "01_a.jpg"},
                                           {"seq": 2, "file": None, "unavailable": True, "failed": True, "error": "timed out"}])
    d_lost = manifest("LOST", "#LOST", [{"seq": 1, "file": None, "unavailable": True, "error": "HTTP Error 404: Not Found"}])
    root = real_root
    arch = intake.archived_orders(proj)
    chk("archived_orders: 못 받은 것과 사라진 것을 따로 센다",
        arch["#RETRY"]["failed"] == 1 and arch["#RETRY"]["lost"] == 0 and arch["#LOST"]["lost"] == 1 and arch["#LOST"]["failed"] == 0
        and arch["#OK"]["failed"] == 0 and arch["#OK"]["lost"] == 0, arch)

    print("\n══ 발송 상태 — Shopify 값을 읽기만 ══")
    chk("FULFILLED = 발송", intake.ship_state({"displayFulfillmentStatus": "FULFILLED"}) == ("shipped", "발송"))
    chk("PARTIALLY_FULFILLED = 일부 발송", intake.ship_state({"displayFulfillmentStatus": "PARTIALLY_FULFILLED"}) == ("partial", "일부 발송"))
    chk("취소가 먼저", intake.ship_state({"displayFulfillmentStatus": "FULFILLED", "cancelledAt": "2026-12-01T00:00:00Z"}) == ("cancelled", "취소"))
    chk("아직 = 빈 칸 (값이 없는 옛 응답 포함)", intake.ship_state({"displayFulfillmentStatus": "UNFULFILLED"}) == ("", "") and intake.ship_state({}) == ("", ""))
    chk("주문 조회에 발송·취소 필드가 들어 있다", "displayFulfillmentStatus" in intake.ORDERS_QUERY and "cancelledAt" in intake.ORDERS_QUERY)

    print("\n══ 표 — 다시 받기 · 발송 · 인쇄/컷 체크 ══")
    order = lambda name, **kw: dict({"name": name, "createdAt": "2026-12-01T10:00:00Z", "lineItems": {"nodes": []}}, **kw)
    orders = [order("#OK"), order("#RETRY"), order("#LOST", displayFulfillmentStatus="FULFILLED"), order("#NEW")]
    rows = webui.build_rows(orders, arch)
    by = dict((r["name"], r) for r in rows)
    chk("못 받은 사진이 있는 주문 = 다시 받기 (retry)", by["#RETRY"]["kind"] == "retry" and "다시 받기" in by["#RETRY"]["state"], by["#RETRY"]["state"])
    chk("사라진 사진만 있는 주문 = 유실 그대로", by["#LOST"]["kind"] == "lost")
    chk("발송 칸", by["#LOST"]["shipKind"] == "shipped" and by["#LOST"]["ship"] == "발송" and by["#OK"]["shipKind"] == "")
    chk("체크 전: 인쇄·컷 빈 칸 · 시트가 없으면 다음 할 일도 없음", by["#OK"]["printed"] == "" and by["#OK"]["cut"] == "" and by["#OK"]["postKind"] == "")
    note = webui.summary_note(rows)
    chk("요약: 안 받음 · 못 받은 사진", "안 받음 1" in note and "못 받은 사진 1" in note, note)

    open(os.path.join(d_ok, "03_output", "s.ai"), "w").close()
    with open(os.path.join(d_ok, "_board.json"), "w", encoding="utf-8") as f:
        json.dump({"version": 1, "units": {"0": {"bases": ["x"], "main": ""}}, "later": {"keep": 1}}, f)
    webui.STATE.rows = webui.build_rows(orders, arch)
    row_ok = lambda: [r for r in webui.STATE.rows if r["name"] == "#OK"][0]
    chk("시트가 있고 안 찍었으면 인쇄할 것", row_ok()["postKind"] == "print" and "인쇄 대기 1" in webui.summary_note(webui.STATE.rows))
    code, out = webui.act_mark("#OK", "printed", True)
    doc = json.load(open(os.path.join(d_ok, "_board.json"), encoding="utf-8"))
    chk("인쇄함 체크 → _board.json 에 시각 · 다른 키는 그대로",
        code == 200 and out["marks"]["printed"] and doc["marks"]["printedAt"] == out["marks"]["printed"]
        and doc["units"] == {"0": {"bases": ["x"], "main": ""}} and doc["later"] == {"keep": 1}, doc)
    chk("표가 바로 바뀐다 — 다음은 컷", row_ok()["printed"] and row_ok()["postKind"] == "cut" and "컷 대기 1" in webui.summary_note(webui.STATE.rows))
    webui.act_mark("#OK", "cut", True)
    chk("컷함까지 누르면 할 일 없음", row_ok()["cut"] and row_ok()["postKind"] == "")
    code, out = webui.act_mark("#OK", "printed", False)
    doc = json.load(open(os.path.join(d_ok, "_board.json"), encoding="utf-8"))
    chk("다시 누르면 지운다", code == 200 and out["marks"]["printed"] == "" and "printedAt" not in doc["marks"] and doc["marks"]["cutAt"])
    chk("모르는 체크·모르는 주문은 거절", webui.act_mark("#OK", "shipped", True)[0] == 400 and webui.act_mark("#없음", "cut", True)[0] == 400)
    chk("다시 읽어도 체크가 남는다 (폴더에서 읽음)", [r for r in webui.build_rows(orders, arch) if r["name"] == "#OK"][0]["cut"] != "")
    shipped = dict(row_ok(), shipKind="shipped", postKind="print", cutKind="wait", sheetKind="wait")
    chk("발송 끝난 주문은 손볼 것으로 세지 않는다 (사진 받기만 센다)",
        webui.summary_note([shipped]) == "주문 1건 · 전부 처리됨" and "안 받음 1" in webui.summary_note([dict(shipped, kind="new")]))

    print("\n══ 새 주문 확인 ══")
    webui.STATE.known, webui.STATE.fresh = None, []
    chk("처음 불러올 때는 기준만 잡는다 (알리지 않음)", webui.note_new_orders([order("#1"), order("#2")]) == [] and webui.STATE.fresh == [])
    chk("같은 목록이면 새 주문 없음", webui.note_new_orders([order("#1"), order("#2")]) == [])
    chk("새로 보인 주문번호만", webui.note_new_orders([order("#3"), order("#2"), order("#1")]) == ["#3"] and webui.STATE.fresh == ["#3"])
    chk("확인을 누르기 전에는 남고, 다시 세지 않는다", webui.note_new_orders([order("#4"), order("#3")]) == ["#4"] and webui.STATE.fresh == ["#3", "#4"])
    chk("화면에 실린다", webui.STATE.snapshot(0)["fresh"] == ["#3", "#4"] and webui.STATE.snapshot(0)["checkedAt"] != "")
    webui.STATE.known, webui.STATE.fresh, webui.STATE.rows = None, [], []

    print("\n══ 인쇄용 PDF — 시트 목록 · 내보내기 · Acrobat 열기 ══")
    import time as _time
    pd = make_project(root, "PDFORDER", originals=["01_a.jpg"],
                      sheets=["20261201_100000_COMPOSED_sheet01.ai", "20261203_090000_COMPOSED_sheet01.ai",
                              "20261203_090000_COMPOSED_sheet02.ai", "notes.txt", "20261201_100000_COMPOSED_sheet01.pdf"])
    od = os.path.join(pd, "03_output")
    now = _time.time()
    os.utime(os.path.join(od, "20261201_100000_COMPOSED_sheet01.ai"), (now - 3000, now - 3000))
    os.utime(os.path.join(od, "20261201_100000_COMPOSED_sheet01.pdf"), (now - 2000, now - 2000))
    os.utime(os.path.join(od, "20261203_090000_COMPOSED_sheet01.ai"), (now - 100, now - 100))
    os.utime(os.path.join(od, "20261203_090000_COMPOSED_sheet02.ai"), (now - 100, now - 100))
    fl = webui.sheet_files(pd)
    chk("시트 목록 = .ai 만 · 최근 것부터", [f["file"] for f in fl] == ["20261203_090000_COMPOSED_sheet01.ai", "20261203_090000_COMPOSED_sheet02.ai",
                                                              "20261201_100000_COMPOSED_sheet01.ai"], [f["file"] for f in fl])
    chk("PDF 가 .ai 보다 새로우면 있음, 없으면 빈 칸", fl[2]["pdf"] == "ok" and fl[2]["pdfAt"] and fl[0]["pdf"] == "" and fl[0]["pdfAt"] == "")
    os.utime(os.path.join(od, "20261201_100000_COMPOSED_sheet01.ai"), (now - 1000, now - 1000))
    chk(".ai 를 PDF 뒤에 다시 저장했으면 낡음", webui.sheet_files(pd)[2]["pdf"] == "stale")
    chk("시트 폴더가 없으면 빈 목록", webui.sheet_files(os.path.join(root, "없는폴더")) == [])

    webui.STATE.rows = [{"name": "#PDF", "folderPath": pd}]
    launched, opened = [], []
    real_launch, real_open, real_thread = webui.launch_illustrator, webui.open_pdf, webui.threading.Thread

    class NoThread(object):
        def __init__(self, target=None, args=(), daemon=None):
            launched.append(("watch", args))

        def start(self):
            pass

    webui.launch_illustrator = lambda script, launch, extra=None: launched.append((script, launch))
    webui.open_pdf = lambda path: opened.append(path)
    webui.threading.Thread = NoThread
    try:
        code, out = webui.act_pdf({"name": "#PDF", "files": ["20261203_090000_COMPOSED_sheet01.ai", "../../x.ai", "notes.txt", "없는.ai",
                                                            "20261203_090000_COMPOSED_sheet01.ai"]})
        chk("내보내기: 그 폴더에 있는 .ai 만, 한 번씩 → Everstory_export_pdf.jsx 에 전체 경로로",
            code == 200 and out["count"] == 1 and launched[0][0] == webui.PDF_JSX
            and launched[0][1] == {"files": [os.path.join(od, "20261203_090000_COMPOSED_sheet01.ai")]}, launched)
        chk("내보낸 PDF 를 기다린다 (같은 이름 .pdf)", launched[1][0] == "watch"
            and launched[1][1][0] == [os.path.join(od, "20261203_090000_COMPOSED_sheet01.pdf")], launched[1:])
        chk("고른 것이 없으면 거절 · 모르는 주문 거절", webui.act_pdf({"name": "#PDF", "files": ["../x.ai"]})[0] == 400
            and webui.act_pdf({"name": "#없음", "files": ["a.ai"]})[0] == 400 and len(launched) == 2)
        many = ["many_%02d.ai" % i for i in range(webui.PDF_FILES_MAX + 1)]
        for n in many:
            open(os.path.join(od, n), "w").close()
        chk("한 번에 내보내는 수 제한 (넘으면 아무것도 안 넘긴다)", webui.act_pdf({"name": "#PDF", "files": many})[0] == 400 and len(launched) == 2
            and webui.act_pdf({"name": "#PDF", "files": many[:webui.PDF_FILES_MAX]})[0] == 200 and len(launched) == 4)
        for n in many:
            os.remove(os.path.join(od, n))
        code, out = webui.act_pdf_open({"name": "#PDF", "file": "20261201_100000_COMPOSED_sheet01.ai"})
        chk("있는 PDF 열기", code == 200 and opened == [os.path.join(od, "20261201_100000_COMPOSED_sheet01.pdf")], opened)
        chk("PDF 가 없는 시트는 열지 않는다", webui.act_pdf_open({"name": "#PDF", "file": "20261203_090000_COMPOSED_sheet02.ai"})[0] == 400 and len(opened) == 1)
        # 기다리기 — since 뒤에 적힌 PDF 만 연다 (옛 PDF 는 다시 적힐 때까지 기다린다)
        del opened[:]
        old_pdf = os.path.join(od, "20261201_100000_COMPOSED_sheet01.pdf")
        new_pdf = os.path.join(od, "20261203_090000_COMPOSED_sheet01.pdf")
        with open(new_pdf, "w") as f:
            f.write("x")
        got = webui.watch_pdfs([old_pdf, new_pdf], now - 50, wait=0.3, tick=0.05)
        chk("새로 적힌 PDF 만 연다 · 옛 PDF 는 안 연다", got == [new_pdf] and opened == [new_pdf], opened)
        chk("스크립트 파일이 있다", os.path.isfile(webui.PDF_JSX))
    finally:
        webui.launch_illustrator, webui.open_pdf, webui.threading.Thread = real_launch, real_open, real_thread
        webui.STATE.rows = []

    print("\n══ 시트 열기 — .ai 는 Illustrator 2026 으로 · 폴더는 Finder 로 ══")
    ran = []
    real_popen, real_ai, real_dry = webui.subprocess.Popen, webui.ILLUSTRATOR_APP, webui.DRY_LAUNCH_DIR
    webui.subprocess.Popen = lambda cmd, **kw: ran.append(cmd)
    webui.DRY_LAUNCH_DIR = ""
    webui.STATE.rows = [{"name": "#PDF", "folderPath": pd}]
    try:
        webui.ILLUSTRATOR_APP = pd                     # 있는 폴더 = 2026 이 깔려 있는 경우
        code, out = webui.act_sheet_open({"name": "#PDF", "what": "ai", "file": "20261203_090000_COMPOSED_sheet01.ai"})
        chk(".ai 열기 = Illustrator 2026 으로 그 시트를", code == 200
            and ran == [["open", "-a", pd, os.path.join(od, "20261203_090000_COMPOSED_sheet01.ai")]], ran)
        webui.ILLUSTRATOR_APP = os.path.join(root, "없는 앱.app")
        webui.act_sheet_open({"name": "#PDF", "what": "ai", "file": "20261203_090000_COMPOSED_sheet01.ai"})
        chk("2026 이 없으면 기본 앱으로", ran[-1] == ["open", os.path.join(od, "20261203_090000_COMPOSED_sheet01.ai")], ran[-1])
        code, out = webui.act_sheet_open({"name": "#PDF", "what": "folder"})
        chk("폴더 = 그 주문의 03_output", code == 200 and ran[-1] == ["open", od], ran[-1])
        n = len(ran)
        chk("그 폴더에 없는 파일·경로 조각·.pdf·모르는 주문·모르는 종류는 거절 (아무것도 안 연다)",
            webui.act_sheet_open({"name": "#PDF", "what": "ai", "file": "../../x.ai"})[0] == 400
            and webui.act_sheet_open({"name": "#PDF", "what": "ai", "file": "20261201_100000_COMPOSED_sheet01.pdf"})[0] == 400
            and webui.act_sheet_open({"name": "#없음", "what": "ai", "file": "20261203_090000_COMPOSED_sheet01.ai"})[0] == 400
            and webui.act_sheet_open({"name": "#없음", "what": "folder"})[0] == 400
            and webui.act_sheet_open({"name": "#PDF", "what": "rm"})[0] == 400 and len(ran) == n)
        webui.DRY_LAUNCH_DIR = os.path.join(root, "dry_open")
        chk("개발용 --dry-launch: 앱을 안 띄우고 명령만 남긴다", webui.act_sheet_open({"name": "#PDF", "what": "folder"})[0] == 200
            and len(ran) == n and len(os.listdir(webui.DRY_LAUNCH_DIR)) == 1)
    finally:
        webui.subprocess.Popen, webui.ILLUSTRATOR_APP, webui.DRY_LAUNCH_DIR = real_popen, real_ai, real_dry
        webui.STATE.rows = []

    print("\n══ 시트 인쇄 — PDF 를 프린터로 바로 (Acrobat 인쇄 창 없이) ══")
    sp, sent = webui.sheet_print, []
    prof = {"version": 1, "printer": "TESTPRN", "summary": {"paper": "A4", "mediaType": "Glossy", "quality": "Best"},
            "options": {"media": "A4", "EPIJ_Medi": "92"}}
    real_sp = (sp.load, sp.send, sp.printer_ready, webui.DRY_LAUNCH_DIR)
    sp.load = lambda path=None: prof
    sp.send = lambda profile, pdf, title=None, hold=False: (sent.append((profile["printer"], pdf)) or "TESTPRN-7")
    sp.printer_ready = lambda printer: printer == "TESTPRN"
    webui.DRY_LAUNCH_DIR = ""
    webui._PRINTER_SEEN.update(name="", ok=False, at=0.0)
    webui._LAST_PRINT.clear()
    webui.STATE.rows = [{"name": "#PDF", "folderPath": pd}]
    ok_ai, stale_ai, none_ai = "20261203_090000_COMPOSED_sheet01.ai", "20261201_100000_COMPOSED_sheet01.ai", "20261203_090000_COMPOSED_sheet02.ai"
    try:
        chk("설정이 있고 프린터가 있으면 쓸 수 있다 (요약 = 용지 · 종류 · 품질)",
            webui.print_info() == {"ready": True, "printer": "TESTPRN", "summary": "A4 · Glossy · Best"}, webui.print_info())
        webui.composed.mark_board(pd, "cut", True)
        code, out = webui.act_print({"name": "#PDF", "file": ok_ai})
        chk("인쇄: 그 시트의 PDF 를 설정대로 프린터로", code == 200 and out["job"] == "TESTPRN-7" and sent == [("TESTPRN", new_pdf)], (code, out, sent))
        rec = webui.composed.board_prints(pd).get(ok_ai) or {}
        chk("보낸 것을 주문 폴더에 적는다 (시각 · 작업 · 횟수) — 다른 체크는 그대로",
            rec.get("job") == "TESTPRN-7" and rec.get("count") == 1 and rec.get("sentAt") and webui.composed.board_marks(pd)["cut"] != "", rec)
        row = [r for r in webui.sheet_files(pd) if r["file"] == ok_ai][0]
        chk("시트 목록에 보낸 시각이 실린다 · 안 보낸 시트는 빈 칸",
            len(row["printAt"]) == 11 and [r for r in webui.sheet_files(pd) if r["file"] == none_ai][0]["printAt"] == "", row["printAt"])
        chk("연달아 누르면 한 번만 나간다", webui.act_print({"name": "#PDF", "file": ok_ai})[0] == 400 and len(sent) == 1)
        webui._LAST_PRINT.clear()
        chk("잠깐 뒤 다시 누르면 또 나가고 횟수가 는다", webui.act_print({"name": "#PDF", "file": ok_ai})[0] == 200 and len(sent) == 2
            and webui.composed.board_prints(pd)[ok_ai]["count"] == 2)
        code, out = webui.act_print({"name": "#PDF", "file": stale_ai})
        chk("낡은 PDF 는 안 보낸다 (다시 내보내라고 알림)", code == 400 and "낡았" in out["error"] and len(sent) == 2, out)
        code, out = webui.act_print({"name": "#PDF", "file": none_ai})
        chk("PDF 가 없는 시트는 안 보낸다", code == 400 and "PDF 가 없" in out["error"] and len(sent) == 2, out)
        chk("그 폴더에 없는 파일·경로 조각·모르는 주문은 거절",
            webui.act_print({"name": "#PDF", "file": "../../x.ai"})[0] == 400 and webui.act_print({"name": "#PDF", "file": "없는.ai"})[0] == 400
            and webui.act_print({"name": "#없음", "file": ok_ai})[0] == 400 and len(sent) == 2)

        def boom(profile, pdf, title=None, hold=False):
            raise ValueError("프린터로 못 보냈어요: 꺼져 있음")
        webui._LAST_PRINT.clear()
        sp.send = boom
        code, out = webui.act_print({"name": "#PDF", "file": ok_ai})
        chk("lp 가 실패하면 이유를 알리고 적지 않는다", code == 400 and "꺼져 있음" in out["error"] and webui.composed.board_prints(pd)[ok_ai]["count"] == 2, out)
        sp.send = lambda profile, pdf, title=None, hold=False: (sent.append((profile["printer"], pdf)) or "TESTPRN-8")
        chk("실패한 뒤에는 바로 다시 누를 수 있다", webui.act_print({"name": "#PDF", "file": ok_ai})[0] == 200 and len(sent) == 3)

        webui._LAST_PRINT.clear()
        webui._PRINTER_SEEN.update(name="", ok=False, at=0.0)
        sp.printer_ready = lambda printer: False
        chk("프린터가 등록돼 있지 않으면 버튼이 꺼지고 보내지 않는다",
            webui.print_info()["ready"] is False and "TESTPRN" in webui.print_info()["reason"]
            and webui.act_print({"name": "#PDF", "file": ok_ai})[0] == 400 and len(sent) == 3)
        sp.load = lambda path=None: None
        chk("설정이 없으면 버튼이 꺼지고 보내지 않는다 (추측해서 보내지 않는다)",
            webui.print_info()["ready"] is False and webui.act_print({"name": "#PDF", "file": ok_ai})[0] == 400 and len(sent) == 3)

        sp.load = lambda path=None: prof
        webui.DRY_LAUNCH_DIR = os.path.join(root, "dry")
        webui._LAST_PRINT.clear()
        code, out = webui.act_print({"name": "#PDF", "file": ok_ai})
        dry = [n for n in os.listdir(webui.DRY_LAUNCH_DIR) if n.startswith("print_")]
        with open(os.path.join(webui.DRY_LAUNCH_DIR, dry[0]), encoding="utf-8") as f:
            cmd = json.load(f)["print"]
        chk("개발용 --dry-launch: 프린터로 안 보내고 보낼 명령만 남긴다",
            code == 200 and len(sent) == 3 and cmd[:3] == ["lp", "-d", "TESTPRN"] and cmd[-1] == new_pdf and "media=A4" in cmd, cmd[:6])

        # 보드로 보낸 인쇄 = '인쇄함' 체크 자동 (2026-12-05) — 묶음(같은 시각 머리말)을 전부 보냈을 때만
        webui.DRY_LAUNCH_DIR = ""
        webui._LAST_PRINT.clear()
        sp.printer_ready = lambda printer: printer == "TESTPRN"
        webui._PRINTER_SEEN.update(name="", ok=False, at=0.0)
        sheet2 ="20261203_090000_COMPOSED_sheet02.ai"
        chk("묶음 = 같은 시각 머리말의 .ai · 머리말 없는 이름은 그 시트 하나",
            set(webui.composed.sheet_batch(pd, ok_ai)) == {ok_ai, sheet2}
            and webui.composed.sheet_batch(pd, "손으로 만든 시트.ai") == ["손으로 만든 시트.ai"], webui.composed.sheet_batch(pd, ok_ai))
        chk("sheet01 만 보냈으면 (sheet02 남음) '인쇄함' 체크를 켜지 않는다", webui.composed.board_marks(pd)["printed"] == "")
        pdf2 = os.path.join(od, sheet2[:-3] + ".pdf")
        with open(pdf2, "wb") as f:
            f.write(b"%PDF-1.7 test")
        t2 = os.path.getmtime(os.path.join(od, sheet2)) + 5
        os.utime(pdf2, (t2, t2))
        webui.STATE.rows = [{"name": "#PDF", "folderPath": pd, "sheets": 2}]
        code, out = webui.act_print({"name": "#PDF", "file": sheet2})
        got = webui.composed.board_marks(pd)["printed"]
        chk("마지막 장까지 보내면 '인쇄함' 체크가 켜지고 표 줄도 바로 바뀐다 (컷 체크는 그대로)",
            code == 200 and out["marked"] is True and got != "" and webui.STATE.rows[0]["printed"] == got
            and webui.composed.board_marks(pd)["cut"] != "" and "인쇄 체크 켬" in webui.STATE.log[-1], (code, out, got, webui.STATE.rows[0]))
        webui._LAST_PRINT.clear()
        code, out = webui.act_print({"name": "#PDF", "file": ok_ai})
        chk("이미 켜져 있으면 다시 보내도 시각을 바꾸지 않는다", code == 200 and out["marked"] is False and webui.composed.board_marks(pd)["printed"] == got)
        webui.act_mark("#PDF", "printed", False)
        webui._LAST_PRINT.clear()
        code, out = webui.act_print({"name": "#PDF", "file": ok_ai})
        chk("손으로 끈 뒤 다시 보내면 (묶음은 이미 다 보낸 상태) 다시 켠다", code == 200 and out["marked"] is True and webui.composed.board_marks(pd)["printed"] != "")

        chk("재질: 매니페스트가 없으면 빈 칸", webui.order_material(pd) == "")
        with open(os.path.join(pd, "_order.json"), "w", encoding="utf-8") as f:
            json.dump({"job": {"material": "White Matte"}}, f)
        chk("재질: 주문의 재질 (어떤 용지를 넣을지)", webui.order_material(pd) == "White Matte")
        with open(os.path.join(pd, "_order.json"), "w", encoding="utf-8") as f:
            json.dump({"job": {"material": None}}, f)
        chk("재질: 못 읽으면 빈 칸", webui.order_material(pd) == "")
        real_units = webui.intake.job_units
        webui.intake.job_units = lambda manifest: [{"material": "Translucent"}, {"material": "White Matte"}, {"material": "Translucent"}, {"material": None}]
        try:
            chk("재질: 장마다 다르면 'A 또는 B'", webui.order_material(pd) == "Translucent 또는 White Matte", webui.order_material(pd))
        finally:
            webui.intake.job_units = real_units
    finally:
        sp.load, sp.send, sp.printer_ready, webui.DRY_LAUNCH_DIR = real_sp
        webui._LAST_PRINT.clear()
        webui._PRINTER_SEEN.update(name="", ok=False, at=0.0)
        webui.STATE.rows = []

finally:
    shutil.rmtree(root, ignore_errors=True)

passed = sum(1 for x in OK if x)
print("\n%d/%d 통과  %s" % (passed, len(OK), "✅" if passed == len(OK) else "❌"))
sys.exit(0 if passed == len(OK) else 1)
