#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""'사진 인화' 화면 백엔드(photoprint_board.py) 검증. 네트워크 없음 (127.0.0.1 임시 서버만), Illustrator 안 부름.

  · 백엔드 상수(용지·형식)가 Everstory_photoprint.jsx 와 같은지 · engine_js 추출 (node 가 있으면 실제로 돌려 본다)
  · 사진 받기 — Finder 고르기(osascript 는 가짜로) · 끌어다 놓기 사본 · 같은 내용 다시 쓰기 · HEIC → JPG (sips, EXIF 회전 유지)
  · 썸네일이 EXIF 회전 태그를 남기는지 (안 남기면 화면에서 누워 보이고 Illustrator 와 방향이 갈린다)
  · 'Illustrator 에서 만들기' 요청 검사 — 겹침 · 용지 밖 · 크기 불일치 · 없는 파일 · 블리드 줄이기 · 빈 장 빼기
  · 만든 것 목록 · 열기 경로 거르기 · HTTP 라우트 (토큰 · 업로드 · 만들기 → --dry-launch 기록 · 연타)

  python3 photoprint_board_test.py
"""

import importlib.util
import io
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import threading
import urllib.error
import urllib.request
import zlib

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
JSX = os.path.join(ROOT, "Everstory_photoprint.jsx")


def _load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, name + ".py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


pb = _load("photoprint_board")
webui = _load("webui")
OK = []
SKIPPED = []


def chk(name, cond, extra=""):
    OK.append(bool(cond))
    print(("✅" if cond else "❌") + " " + name + ("   " + str(extra) if extra else ""))


def skip(name, reason):
    SKIPPED.append(name)
    print("⏭ " + name + "   " + reason)


def png_bytes(w, h):
    """RGB PNG (무늬만 있는 시험용 사진)."""
    rows = bytearray()
    for y in range(h):
        rows.append(0)
        for x in range(w):
            rows += bytes(((x * 3) % 256, (y * 3) % 256, 140))

    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(bytes(rows))) + chunk(b"IEND", b""))


def with_orientation(jpeg, value):
    """JPEG 에 EXIF Orientation 태그 하나를 넣는다 (아이폰 사진 흉내)."""
    tiff = b"MM\x00\x2a\x00\x00\x00\x08" + b"\x00\x01" + struct.pack(">HHIHH", 0x112, 3, 1, value, 0) + b"\x00\x00\x00\x00"
    seg = b"Exif\x00\x00" + tiff
    return jpeg[:2] + b"\xff\xe1" + struct.pack(">H", len(seg) + 2) + seg + jpeg[2:]


def orientation(path):
    with open(path, "rb") as f:
        d = f.read(256 * 1024)
    if d[:2] != b"\xff\xd8":
        return None
    i = 2
    while i + 4 < len(d):
        if d[i] != 0xFF:
            return None
        m, L = d[i + 1], struct.unpack(">H", d[i + 2:i + 4])[0]
        if m == 0xE1 and d[i + 4:i + 10] == b"Exif\0\0":
            t = d[i + 10:i + 2 + L]
            e = "<" if t[:2] == b"II" else ">"
            off = struct.unpack(e + "I", t[4:8])[0]
            for k in range(struct.unpack(e + "H", t[off:off + 2])[0]):
                p = off + 2 + 12 * k
                if struct.unpack(e + "H", t[p:p + 2])[0] == 0x112:
                    return struct.unpack(e + "H", t[p + 8:p + 10])[0]
            return 1
        if m == 0xDA:
            return None
        i += 2 + L
    return None


def sips(*args):
    return subprocess.run(["/usr/bin/sips"] + list(args), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0


root = tempfile.mkdtemp(prefix="photoprint-test-")
srv = server_thread = None
try:
    print("══ .jsx 와 같은 값 ══")
    src = open(JSX, encoding="utf-8").read()
    papers = re.findall(r'\{ label: "([^"]+)", w: ([\d.]+), h: ([\d.]+) \}', src)
    chk("용지 Letter·A4 = PAPER_PRESETS", ("Letter 8.5 × 11″", "215.9", "279.4") in papers and ("A4 210 × 297", "210", "297") in papers
        and pb.PAPERS["letter"][1:] == (215.9, 279.4) and pb.PAPERS["a4"][1:] == (210.0, 297.0))
    ext_re = re.search(r"var PHOTO_EXT_RE = /\\\.\((.*?)\)\$/i;", src).group(1)
    skip_re = re.search(r"var SKIP_EXT_RE = /\\\.\((.*?)\)\$/i;", src).group(1)
    js_ok = re.compile(r"\.(" + ext_re + r")$", re.I)
    js_skip = re.compile(r"\.(" + skip_re + r")$", re.I)
    chk("링크로 놓는 형식 = PHOTO_EXT_RE", all(js_ok.search("a" + e) for e in pb.PHOTO_EXTS)
        and not any(js_ok.search("a" + e) for e in pb.CONVERT_EXTS))
    chk("JPG 로 바꾸는 형식 = SKIP_EXT_RE (HEIC)", all(js_skip.search("a" + e) for e in pb.CONVERT_EXTS))
    chk("자르기 표시 값 = MARK_TRIM·CUT·NONE", "var MARK_TRIM = 0, MARK_CUT = 1, MARK_NONE = 2;" in src and pb.MARKS == (0, 1, 2))
    chk(".jsx 가 보드 값을 읽고 지운다 (consume-once)", "$.global.__EVERSTORY_LAUNCH__ = undefined;" in src and "launch.photoprint" in src)

    js = pb.engine_js(webui.composed, JSX)
    chk("엔진 추출 — window.EverstoryPhotoprint · 배치 함수·크기표", js.count("window.EverstoryPhotoprint = (function () {") == 1
        and "EverstoryComposed" not in js and all(("%s: %s" % (n, n)) in js for n in
        ("_packAll", "_pageOffset", "PHOTO_PRESETS", "PHOTO_PRESET_DEFAULT", "LOW_PPI", "DEF_MARGIN_MM", "_optsFromLaunch")))
    node = shutil.which("node")
    if node:
        probe = ("global.window = {};\n" + js + "\nconst E = window.EverstoryPhotoprint;\n"
                 "const R = E._packAll([{w:101.6,h:152.4,count:2},{w:63.5,h:88.9,count:3}],"
                 "{paperW:215.9,paperH:279.4,orient:1,margin:5,gap:3,fillPage:true});\n"
                 "console.log(JSON.stringify({ok:R.ok, pages:R.pages.length, n:R.pages[0].items.length,"
                 " off:E._pageOffset(R.pages[0],R.paperW,R.paperH,5), def:E.PHOTO_PRESETS[E.PHOTO_PRESET_DEFAULT].label}));\n")
        out = subprocess.run([node, "-e", probe], capture_output=True, text=True, timeout=60)
        try:
            got = json.loads(out.stdout.strip().splitlines()[-1])
        except (ValueError, IndexError):
            got = {"err": out.stderr[-300:]}
        chk("엔진이 브라우저 밖(node)에서도 돈다 — 4×6 기본 · 자동 배치 결과", got.get("ok") and got.get("def") == "4 × 6″"
            and got.get("pages", 0) >= 1 and got.get("n", 0) >= 3, got)
    else:
        skip("엔진 실행", "node 없음")

    print("\n══ 사진 받기 ══")
    pb.CACHE_DIR = os.path.join(root, "cache")
    store = os.path.join(root, "photoprint")
    src_dir = os.path.join(root, "src")
    os.makedirs(src_dir)
    png = os.path.join(src_dir, "사진 원본.png")
    with open(png, "wb") as f:
        f.write(png_bytes(60, 40))
    jpg = os.path.join(src_dir, "IMG_0001.jpg")
    have_sips = os.path.isfile("/usr/bin/sips") and sips("-s", "format", "jpeg", png, "--out", jpg)
    if have_sips:
        rot_jpg = os.path.join(src_dir, "IMG_0002.jpg")
        with open(jpg, "rb") as f:
            data = f.read()
        with open(rot_jpg, "wb") as f:
            f.write(with_orientation(data, 6))
        info = pb.photo_info(rot_jpg)
        chk("사진 정보 — 픽셀(저장된 그대로) · 지문", info["px"] == [60, 40] and not info["missing"] and info["v"], info)
        chk("없는 파일·형식 밖 = missing", pb.photo_info(os.path.join(src_dir, "nope.jpg"))["missing"]
            and pb.photo_info(png.replace(".png", ".txt"))["missing"])
        th = pb.thumbnail(rot_jpg)
        chk("썸네일 = JPG · EXIF 회전 태그 유지 (6)", th and th.endswith(".jpg") and orientation(th) == 6, th and orientation(th))
        chk("썸네일 캐시 — 두 번째는 같은 파일", pb.thumbnail(rot_jpg) == th)
        chk("썸네일 — 사진 아닌 경로는 None", pb.thumbnail("/etc/hosts") is None and pb.thumbnail("relative.jpg") is None)

        heic = os.path.join(src_dir, "IMG_0003.HEIC")
        if sips("-s", "format", "heic", rot_jpg, "--out", heic) and os.path.isfile(heic):
            use = pb.accept_path(heic, store)
            chk("HEIC → photos 폴더 JPG 사본 · 회전 유지", use.endswith(".jpg") and os.path.dirname(use).endswith("photos")
                and orientation(use) == 6 and pb.photo_path_ok(use), use)
            chk("HEIC 사본은 다시 만들지 않는다", pb.accept_path(heic, store) == use)
        else:
            skip("HEIC 변환", "이 Mac 의 sips 가 HEIC 를 못 쓴다")
    else:
        skip("sips 검사 묶음", "sips 없음")
    chk("못 쓰는 형식은 None", pb.accept_path(os.path.join(src_dir, "a.gif"), store) is None)

    # Finder 고르기 — osascript 는 가짜 runner 로
    seen = []

    def fake(out, code=0, err=""):
        def run(cmd, timeout=60):
            seen.append(cmd)
            return code, out, err
        return run
    chk("고르기 — 고른 경로 줄마다", pb.choose_files(fake("/a/b.jpg\n/c d/e.png\n\n")) == ["/a/b.jpg", "/c d/e.png"]
        and seen[-1][0] == "osascript" and "choose file" in seen[-1][2] and "multiple selections" in seen[-1][2])
    chk("고르기 — 취소 = 빈 목록", pb.choose_files(fake("", 1, "execution error: User canceled. (-128)")) == [])
    try:
        pb.choose_files(fake("", 1, "boom"))
        chk("고르기 — 다른 실패는 오류", False)
    except ValueError:
        chk("고르기 — 다른 실패는 오류", True)
    if have_sips:
        code, res = pb.act_choose(store, fake("%s\n%s\n" % (jpg, os.path.join(src_dir, "notes.txt"))))
        chk("고르기 응답 — 사진은 원본 경로 그대로 · 사진 아닌 것은 뺌", code == 200 and len(res["photos"]) == 1
            and res["photos"][0]["path"] == jpg and res["skipped"] == ["notes.txt"], res)

    # 끌어다 놓기 (몸통 = 파일 내용)
    body = png_bytes(30, 20)
    code, res = pb.act_upload(store, "엄마 사진 01.png", io.BytesIO(body), len(body))
    p1 = res.get("photo", {}).get("path", "")
    chk("놓기 — photos 폴더 사본 · ASCII 이름 · 화면 이름은 원래대로", code == 200 and os.path.isfile(p1)
        and os.path.basename(p1) == "01.png" and res["photo"]["name"] == "엄마 사진 01.png", res)
    code, res = pb.act_upload(store, "엄마 사진 01.png", io.BytesIO(body), len(body))
    chk("같은 이름·같은 내용 = 같은 파일 다시 씀", code == 200 and res["photo"]["path"] == p1)
    body2 = png_bytes(31, 20)
    code, res = pb.act_upload(store, "엄마 사진 01.png", io.BytesIO(body2), len(body2))
    chk("같은 이름·다른 내용 = -2", code == 200 and os.path.basename(res["photo"]["path"]) == "01-2.png")
    chk("놓기 — 사진 아닌 형식 거절", pb.act_upload(store, "a.zip", io.BytesIO(b"x"), 1)[0] == 400)
    chk("놓기 — 빈 파일 거절", pb.act_upload(store, "a.jpg", io.BytesIO(b""), 0)[0] == 400)
    chk("놓기 — 덜 받은 파일 거절 · 임시 파일 안 남김", pb.act_upload(store, "b.jpg", io.BytesIO(b"abc"), 10)[0] == 400
        and not [n for n in os.listdir(os.path.dirname(p1)) if n.startswith("tmp")])
    chk("놓기 — 경로 조각은 버린다", os.path.dirname(pb.act_upload(store, "../../x.png", io.BytesIO(body), len(body))[1]["photo"]["path"])
        == os.path.dirname(p1))
    chk("화면 다시 열기 — 있는 것/없는 것", [p["missing"] for p in pb.act_info({"paths": [p1, p1 + ".gone"]})[1]["photos"]] == [False, True])
    chk("화면 다시 열기 — 이상한 요청 거절", pb.act_info({"paths": "x"})[0] == 400)

    print("\n══ 만들기 요청 검사 ══")
    photo = p1
    row = {"path": photo, "name": "엄마.png", "w": 101.6, "h": 152.4, "unit": 0}
    good = {"paper": "letter", "land": False, "crop": True, "bleed": 1, "marks": 0, "margin": 5, "gap": 3,
            "rows": [row, dict(row, w=88.9, h=127, name="작은 것")],
            "pages": [[{"r": 0, "x": 5, "y": 5, "w": 101.6, "h": 152.4}, {"r": 1, "x": 109.6, "y": 5, "w": 88.9, "h": 127}],
                      [], [{"r": 0, "x": 5, "y": 5, "w": 152.4, "h": 101.6}]]}
    launch, summary, (ai, pdf) = pb.build_launch(store, good)
    chk("정상 — 빈 장 뺌 · 용지 세로 · 줄 그대로", launch["photoprint"] == 1 and len(launch["pages"]) == 2
        and launch["paperW"] == 215.9 and launch["paperH"] == 279.4 and launch["rows"][1]["name"] == "작은 것"
        and launch["pages"][1][0]["w"] == 152.4, summary)
    chk("정상 — 블리드 그대로 (칸 사이 3mm)", launch["bleed"] == 1.0)
    chk("저장 경로 = photoprint/<날짜>/PHOTOPRINT_HHMMSS.ai·.pdf", re.search(r"/\d{4}-\d\d-\d\d/PHOTOPRINT_\d{6}\.ai$", ai)
        and pdf == ai[:-3] + ".pdf" and launch["out"] == {"ai": ai, "pdf": pdf})
    chk("요약", summary == "Letter 세로 · 2장 · 사진 3칸", summary)
    tight = json.loads(json.dumps(good))
    tight["pages"][0][1]["x"] = 107.6      # 칸 사이 1mm → 블리드 0.5
    chk("칸 사이가 좁으면 블리드를 틈의 절반으로", pb.build_launch(store, tight)[0]["bleed"] == 0.5)
    tight["crop"] = False
    chk("전체 보이기면 블리드 0", pb.build_launch(store, tight)[0]["bleed"] == 0)
    land = dict(good, land=True, paper="a4", pages=[[{"r": 0, "x": 5, "y": 5, "w": 152.4, "h": 101.6}]])
    L2, s2, _ = pb.build_launch(store, land)
    chk("A4 가로 — 용지 크기 바꿈", L2["paperW"] == 297 and L2["paperH"] == 210 and L2["land"] and s2.startswith("A4 가로"))

    def bad(mut, word):
        b = json.loads(json.dumps(good))
        mut(b)
        try:
            pb.build_launch(store, b)
            return "통과해 버림"
        except ValueError as e:
            return "" if word in str(e) else str(e)
    cases = [
        ("용지", lambda b: b.update(paper="a3"), "Letter 나 A4"),
        ("자르기 표시", lambda b: b.update(marks=5), "자르기 표시"),
        ("블리드", lambda b: b.update(bleed=9), "블리드"),
        ("없는 파일", lambda b: b["rows"][0].update(path=photo + ".gone"), "못 찾았어요"),
        ("상대 경로", lambda b: b["rows"][0].update(path="01.png"), "못 찾았어요"),
        ("형식 밖", lambda b: b["rows"][0].update(path="/etc/hosts"), "못 찾았어요"),
        ("겹침", lambda b: b["pages"][0][1].update(x=100), "겹친"),
        ("용지 밖", lambda b: b["pages"][0][1].update(x=130), "용지 밖"),
        ("크기 불일치", lambda b: b["pages"][0][0].update(w=100), "안 맞아요"),
        ("줄 번호", lambda b: b["pages"][0][0].update(r=7), "안 맞아요"),
        ("줄 번호 bool", lambda b: b["pages"][0][0].update(r=True), "안 맞아요"),
        ("NaN", lambda b: b["pages"][0][0].update(x=float("nan")), "자리"),
        ("빈 배치", lambda b: b.update(pages=[[], []]), "놓인 사진이 없어요"),
        ("빈 목록", lambda b: b.update(rows=[]), "사진 목록"),
        ("장 수", lambda b: b.update(pages=[[]] * 21), "장 수"),
    ]
    wrong = ["%s → %s" % (n, r) for n, m, w in cases for r in [bad(m, w)] if r]
    chk("이상한 요청 %d가지는 이유와 함께 거부" % len(cases), not wrong, "; ".join(wrong))

    print("\n══ 만든 것 ══")
    import datetime as _dt
    day = os.path.join(store, _dt.date.today().isoformat())
    os.makedirs(day, exist_ok=True)
    for n in ("PHOTOPRINT_101010.ai", "PHOTOPRINT_101010.pdf", "PHOTOPRINT_120000.ai", "notes.txt"):
        open(os.path.join(day, n), "w").close()
    old = _dt.datetime.now().timestamp() - 100
    os.utime(os.path.join(day, "PHOTOPRINT_101010.ai"), (old, old))
    outs = pb.list_outputs(store)
    chk("목록 — 새것부터 · PDF 상태", [o["base"] for o in outs] == ["PHOTOPRINT_120000", "PHOTOPRINT_101010"]
        and outs[0]["pdf"] == "" and outs[1]["pdf"] == "ok" and outs[1]["ai"], outs)
    today = _dt.date.today().isoformat()
    chk("열기 — 있는 파일만", pb.output_file(store, today, "PHOTOPRINT_101010", "pdf") == os.path.join(day, "PHOTOPRINT_101010.pdf")
        and pb.output_file(store, today, "PHOTOPRINT_120000", "pdf") is None
        and pb.output_file(store, today, "", "folder") == day)
    chk("열기 — 경로 조작 거절", pb.output_file(store, "../x", "PHOTOPRINT_101010", "pdf") is None
        and pb.output_file(store, today, "../../etc/passwd", "pdf") is None
        and pb.output_file(store, today, "PHOTOPRINT_101010", "sh") is None)

    print("\n══ HTTP ══")
    dry = os.path.join(root, "dry")
    webui.PHOTOPRINT_DIR = store
    webui.DRY_LAUNCH_DIR = dry
    webui.TOKEN = "tok-test"
    webui.STATE.emit = lambda text: None
    srv = webui.HTTPServer(("127.0.0.1", 0), webui.Handler)
    server_thread = threading.Thread(target=srv.serve_forever, daemon=True)
    server_thread.start()
    base = "http://127.0.0.1:%d" % srv.server_address[1]
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

    def req(path, data=None, ctype="application/json", token=True):
        url = base + path + (("&" if "?" in path else "?") + "t=tok-test" if token else "")
        r = urllib.request.Request(url, data=data, headers={"Content-Type": ctype} if data is not None else {},
                                   method="POST" if data is not None else "GET")
        try:
            with opener.open(r, timeout=20) as resp:
                return resp.status, resp.headers, resp.read()
        except urllib.error.HTTPError as e:
            return e.code, e.headers, e.read()

    st, hd, body_ = req("/photoprint")
    chk("화면: 200 HTML", st == 200 and "text/html" in hd["Content-Type"] and "사진 인화".encode() in body_)
    chk("토큰 없으면 403", req("/photoprint", token=False)[0] == 403 and req("/api/photoprint/outputs", token=False)[0] == 403
        and req("/api/photoprint/make", b"{}", token=False)[0] == 403)
    st, hd, body_ = req("/photoprint/engine.js")
    chk("엔진 스크립트", st == 200 and "javascript" in hd["Content-Type"] and b"window.EverstoryPhotoprint" in body_)
    st, _, body_ = req("/api/photoprint/outputs")
    chk("만든 것 목록", st == 200 and len(json.loads(body_)["outputs"]) == 2)
    chk("모르는 경로 404", req("/api/photoprint/nope")[0] == 404)
    up = png_bytes(25, 25)
    st, _, body_ = req("/api/photoprint/upload?name=" + urllib.request.quote("새 사진.png"), up, "application/octet-stream")
    got = json.loads(body_)
    chk("업로드 (몸통 = 파일)", st == 200 and os.path.isfile(got["photo"]["path"]) and got["photo"]["name"] == "새 사진.png", got)
    if have_sips:
        st, hd, body_ = req("/api/photoprint/thumb?path=" + urllib.request.quote(got["photo"]["path"]) + "&v=1")
        chk("썸네일 JPG · 캐시 헤더", st == 200 and hd["Content-Type"] == "image/jpeg" and body_[:2] == b"\xff\xd8"
            and "max-age" in hd["Cache-Control"])
    chk("썸네일 — 사진 아닌 경로 404", req("/api/photoprint/thumb?path=%2Fetc%2Fhosts")[0] == 404)
    st, _, body_ = req("/api/photoprint/info", json.dumps({"paths": [got["photo"]["path"]]}).encode())
    chk("info", st == 200 and json.loads(body_)["photos"][0]["missing"] is False)
    st, _, body_ = req("/api/photoprint/make", json.dumps(good).encode())
    res = json.loads(body_)
    logs = sorted(os.listdir(dry)) if os.path.isdir(dry) else []
    rec = json.load(open(os.path.join(dry, logs[-1]))) if logs else {}
    chk("만들기 → Everstory_photoprint.jsx 로 넘김 (--dry-launch 기록)", st == 200 and res.get("ok") and not res.get("duplicate")
        and rec.get("script") == webui.PHOTOPRINT_JSX and rec["launch"]["photoprint"] == 1
        and rec["launch"]["out"]["pdf"].endswith(".pdf") and res.get("pdf", "").endswith(".pdf"), res)
    st, _, body_ = req("/api/photoprint/make", json.dumps(good).encode())
    chk("같은 배치 연타 = 한 번만", st == 200 and json.loads(body_).get("duplicate") is True and len(os.listdir(dry)) == len(logs))
    st, _, body_ = req("/api/photoprint/make", json.dumps(dict(good, paper="x")).encode())
    chk("만들기 — 잘못된 값 400 + 이유", st == 400 and "Letter" in json.loads(body_)["error"])
    st, _, body_ = req("/api/photoprint/open", json.dumps({"what": "ai", "day": today, "base": "PHOTOPRINT_101010"}).encode())
    opens = [n for n in os.listdir(dry) if n.startswith("open_")]
    chk("열기 — .ai 는 Illustrator 로 (--dry-launch 기록)", st == 200 and opens
        and json.load(open(os.path.join(dry, opens[-1])))["open"][-1].endswith("PHOTOPRINT_101010.ai"))
    chk("열기 — 없는 것 400", req("/api/photoprint/open", json.dumps({"what": "pdf", "day": today, "base": "PHOTOPRINT_120000"}).encode())[0] == 400)
finally:
    if srv is not None:
        srv.shutdown()
        server_thread.join()
        srv.server_close()
    shutil.rmtree(root, ignore_errors=True)

passed = sum(1 for x in OK if x)
print("\n%d/%d 통과  %s" % (passed, len(OK), "✅" if passed == len(OK) else "❌"))
if SKIPPED:
    print("건너뛴 검사 묶음 %d개: %s" % (len(SKIPPED), ", ".join(SKIPPED)))
sys.exit(0 if passed == len(OK) else 1)
