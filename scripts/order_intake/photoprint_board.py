#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""사진 인화 배치 화면 — 주문 보드 툴바 `사진 인화` 의 백엔드 (2026-12-04). 표준 라이브러리만.

누끼 없는 사각 사진을 Letter·A4 용지에 놓아 인화한다. 화면(photoprint.html)은 Everstory_photoprint.jsx 의
배치 엔진(_packAll …)을 브라우저에서 **그대로** 돌려 `자동 배치` 를 하고 (engine_js — 구성 화면과 같은 추출 규칙),
운영자가 끌어서 고친 자리를 `Illustrator 에서 만들기` 로 넘긴다. Illustrator 가 받은 자리 그대로 그린 뒤
.ai 저장 + PDF 저장(칼선 레이어 끔) 을 하고 문서를 닫는다 → 보드가 PDF 를 Acrobat 으로 연다 → 인쇄는 PDF 에서
(사용자 12-04 "일러스트에서 배치, pdf 로 export 하고 출력은 pdf 에서").

사진을 받는 길 (사용자 12-04 "Finder 에서 찾기 · 끌어다 놓기"):
  · `사진 찾기` — 서버가 macOS 파일 고르기 창(osascript `choose file`)을 띄워 **실제 경로**를 받는다.
    앱 창(WKWebView)은 <input type=file> 창을 못 띄운다 (앱에 그 처리가 없다). 원본 파일에 그대로 링크한다.
  · 끌어다 놓기 — 브라우저는 파일 내용만 주고 경로는 안 준다 → 작업 폴더 `photoprint/<날짜>/photos/` 에 사본을 저장해 링크한다.
  · HEIC — Illustrator 가 놓다가 멈춘다 (2026-11-14) → sips 로 JPG 사본을 만들어 그걸 쓴다. EXIF 회전은 sips 가 그대로 넘긴다 (12-04 확인).
산출물: `photoprint/<YYYY-MM-DD>/PHOTOPRINT_<HHMMSS>.ai` · `.pdf` (주문 폴더와 무관 — 고객 사진이 있을 수 있어 gitignore).
썸네일은 JPG (EXIF 회전 태그를 남긴다 → 브라우저가 Illustrator 와 같은 방향으로 보여 준다. PNG 로 뽑으면 태그가 빠져 누워 보인다).
"""

import datetime
import hashlib
import json
import math
import os
import re
import subprocess
import tempfile
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
PAGE_FILE = os.path.join(HERE, "photoprint.html")

# Illustrator 가 바로 링크로 놓는 형식 (photoprint.jsx PHOTO_EXT_RE) · sips 로 JPG 사본을 만들어 쓰는 형식 (SKIP_EXT_RE).
PHOTO_EXTS = (".jpg", ".jpeg", ".png", ".tif", ".tiff", ".psd")
CONVERT_EXTS = (".heic", ".heif")
# 용지 (mm, 세로 기준) — photoprint.jsx PAPER_PRESETS 의 Letter · A4 (사용자 12-04 "letter 나, a4").
PAPERS = {"letter": ("Letter", 215.9, 279.4), "a4": ("A4", 210.0, 297.0)}
MARKS = (0, 1, 2)                  # 재단 표시 · 칼선 CutContour · 없음 (MARK_TRIM · MARK_CUT · MARK_NONE)
ROWS_MAX = 200                     # 줄(사진 × 크기) 수 상한
PAGES_MAX = 20
ITEMS_MAX = 400                    # 모든 장의 칸 합
SIZE_MIN_MM = 10.0                 # 칸 한 변 최소
BLEED_MAX_MM = 3.0
MARGIN_MAX_MM = 30.0
TOL_MM = 0.01                      # 용지 끝·겹침 허용 오차 (화면 좌표 반올림)
NAME_MAX = 120
UPLOAD_MAX = 150 * 1024 * 1024     # 끌어다 놓은 파일 하나
THUMB_PX = 800                     # 큰 사진(5×7″)을 화면에서 볼 만한 크기
CACHE_DIR = os.path.join(os.path.expanduser("~"), "Library", "Caches", "EverstoryBoard", "photoprint")
CHOOSE_TIMEOUT_SEC = 900
OUTPUT_DAYS = 14                   # `최근 만든 것` 에 보이는 기간
OUTPUT_MAX = 12

CHOOSE_SCRIPT = (
    'tell current application to activate\n'
    'set picked to choose file with prompt "인화할 사진을 고르세요 (여러 장 가능)" of type {"public.image"} '
    'with multiple selections allowed\n'
    'set out to ""\n'
    'repeat with f in picked\n'
    '  set out to out & POSIX path of f & linefeed\n'
    'end repeat\n'
    'return out')


def nfc(s):
    return unicodedata.normalize("NFC", s)


def _num(v, lo, hi, what):
    try:
        x = float(v)
    except (TypeError, ValueError):
        raise ValueError("%s 값이 이상해요." % what)
    if not math.isfinite(x) or x < lo - 1e-9 or x > hi + 1e-9:
        raise ValueError("%s 값이 범위를 벗어났어요." % what)
    return x


def _ext(path):
    return os.path.splitext(path)[1].lower()


def photo_path_ok(path):
    """링크로 넘길 수 있는 사진 파일인가 (절대 경로 · 실제 파일 · 형식)."""
    return (isinstance(path, str) and os.path.isabs(path) and os.path.isfile(path)
            and _ext(path) in PHOTO_EXTS)


# ── 사진 정보 · 썸네일 ─────────────────────────────────────────

def _run(cmd, timeout=60):
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    except (OSError, subprocess.SubprocessError) as e:
        return -1, "", str(e)
    return r.returncode, r.stdout, r.stderr


def pixel_size(path):
    """(가로, 세로) 픽셀 — 저장된 그대로(EXIF 회전 전). 해상도는 긴 변으로만 재므로 회전과 상관없다. 못 읽으면 None."""
    code, out, _ = _run(["/usr/bin/sips", "-g", "pixelWidth", "-g", "pixelHeight", path], timeout=30)
    if code != 0:
        return None
    w = re.search(r"pixelWidth:\s*(\d+)", out)
    h = re.search(r"pixelHeight:\s*(\d+)", out)
    return (int(w.group(1)), int(h.group(1))) if w and h else None


def photo_info(path):
    """화면이 쓰는 사진 정보. 파일이 없거나 형식이 안 맞으면 missing."""
    name = nfc(os.path.basename(path)) if isinstance(path, str) else ""
    if not photo_path_ok(path):
        return {"path": path, "name": name, "missing": True}
    st = os.stat(path)
    px = pixel_size(path)
    return {"path": path, "name": name, "missing": False, "px": list(px) if px else None,
            "v": "%d-%d" % (int(st.st_mtime), st.st_size)}


def thumbnail(path, px=THUMB_PX):
    """사진 → JPG 썸네일 (sips). EXIF 회전 태그가 남아 브라우저가 바로 세워 보여 준다. 캐시 경로, 실패하면 None."""
    if not photo_path_ok(path):
        return None
    st = os.stat(path)
    key = hashlib.sha1(("%s|%d|%d|%d" % (os.path.realpath(path), st.st_mtime_ns, st.st_size, px)).encode("utf-8")).hexdigest()
    out = os.path.join(CACHE_DIR, key + ".jpg")
    if os.path.isfile(out):
        return out
    try:
        os.makedirs(CACHE_DIR, exist_ok=True)
        fd, tmp = tempfile.mkstemp(suffix=".jpg", dir=CACHE_DIR)
        os.close(fd)
    except OSError:
        return None
    code, _, _ = _run(["/usr/bin/sips", "-s", "format", "jpeg", "-s", "formatOptions", "80", "-Z", str(px),
                       path, "--out", tmp])
    if code != 0 or not os.path.getsize(tmp):
        try:
            os.remove(tmp)
        except OSError:
            pass
        return None
    os.replace(tmp, out)
    return out


# ── 사진 받기 (Finder · 끌어다 놓기 · HEIC) ─────────────────────

def day_dir(root, now=None):
    return os.path.join(root, (now or datetime.datetime.now()).strftime("%Y-%m-%d"))


def safe_stem(name):
    """파일 이름 → 저장용 ASCII 이름 (한글·공백·기호는 `_`). 경로 조각은 버린다."""
    stem = os.path.splitext(os.path.basename(nfc(str(name or ""))))[0]
    stem = re.sub(r"[^A-Za-z0-9._-]+", "_", stem).strip("._-")[:40]
    return stem or "photo"


def _free_name(folder, stem, ext):
    path = os.path.join(folder, stem + ext)
    k = 2
    while os.path.exists(path):
        path = os.path.join(folder, "%s-%d%s" % (stem, k, ext))
        k += 1
    return path


def _sha1_file(path):
    h = hashlib.sha1()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def convert_heic(src, root, now=None):
    """HEIC → 같은 이름 JPG 사본 (photos 폴더). 이미 만든 사본이 원본보다 새로우면 그대로 쓴다. 실패하면 ValueError."""
    folder = os.path.join(day_dir(root, now), "photos")
    os.makedirs(folder, exist_ok=True)
    tag = hashlib.sha1(os.path.realpath(src).encode("utf-8")).hexdigest()[:6]
    out = os.path.join(folder, "%s_%s.jpg" % (safe_stem(src), tag))
    if os.path.isfile(out) and os.path.getmtime(out) >= os.path.getmtime(src):
        return out
    code, _, err = _run(["/usr/bin/sips", "-s", "format", "jpeg", "-s", "formatOptions", "best", src, "--out", out], timeout=120)
    if code != 0 or not os.path.isfile(out):
        raise ValueError("HEIC 를 JPG 로 못 바꿨어요: %s" % os.path.basename(src))
    return out


def accept_path(path, root, now=None):
    """고른 파일 경로 → 링크로 쓸 경로 (HEIC 는 JPG 사본). 못 쓰는 형식은 None."""
    ext = _ext(path)
    if ext in CONVERT_EXTS:
        return convert_heic(path, root, now)
    if ext in PHOTO_EXTS:
        return path
    return None


def choose_files(runner=_run):
    """macOS 파일 고르기 창 → 고른 경로들 (취소하면 []). 창이 닫힐 때까지 기다린다."""
    code, out, err = runner(["osascript", "-e", CHOOSE_SCRIPT], timeout=CHOOSE_TIMEOUT_SEC)
    if code != 0:
        if "-128" in err or "User canceled" in err or "취소" in err:
            return []
        raise ValueError("파일 고르기 창을 못 띄웠어요: %s" % (err.strip() or code))
    return [p for p in (line.strip() for line in out.splitlines()) if p]


def act_choose(root, runner=_run):
    """`사진 찾기` → (HTTP 코드, 응답)."""
    try:
        picked = choose_files(runner)
    except ValueError as e:
        return 400, {"error": str(e)}
    photos, skipped, errors = [], [], []
    for p in picked:
        try:
            use = accept_path(p, root)
        except ValueError as e:
            errors.append(str(e))
            continue
        if use is None:
            skipped.append(nfc(os.path.basename(p)))
            continue
        info = photo_info(use)
        info["name"] = nfc(os.path.basename(p))     # 화면에는 고른 원래 이름 (HEIC 사본이어도)
        photos.append(info)
    return 200, {"photos": photos, "skipped": skipped, "errors": errors}


def act_upload(root, name, stream, length, now=None):
    """끌어다 놓은 파일 하나 (요청 몸통 = 파일 내용) → photos 폴더에 사본 → (HTTP 코드, 응답).

    같은 이름·같은 내용이 이미 있으면 그 파일을 다시 쓴다 (같은 사진을 두 번 놓아도 사본이 쌓이지 않게).
    """
    name = nfc(os.path.basename(str(name or "")))[:NAME_MAX]
    ext = _ext(name)
    if ext not in PHOTO_EXTS + CONVERT_EXTS:
        return 400, {"error": "사진 파일(JPG·PNG·TIFF·PSD·HEIC)만 놓을 수 있어요: %s" % (name or "?")}
    if length <= 0 or length > UPLOAD_MAX:
        return 400, {"error": "파일이 비었거나 너무 커요 (%d MB 까지): %s" % (UPLOAD_MAX // (1024 * 1024), name)}
    folder = os.path.join(day_dir(root, now), "photos")
    os.makedirs(folder, exist_ok=True)
    fd, tmp = tempfile.mkstemp(suffix=ext, dir=folder)
    try:
        left = length
        with os.fdopen(fd, "wb") as f:
            while left > 0:
                chunk = stream.read(min(left, 1 << 20))
                if not chunk:
                    raise ValueError("파일을 다 받지 못했어요: %s" % name)
                f.write(chunk)
                left -= len(chunk)
        stem = safe_stem(name)
        digest = _sha1_file(tmp)
        same = None
        for n in sorted(os.listdir(folder)):
            p = os.path.join(folder, n)
            if (n.startswith(stem) and _ext(n) == ext and p != tmp and os.path.getsize(p) == length
                    and _sha1_file(p) == digest):
                same = p
                break
        if same:
            os.remove(tmp)
            path = same
        else:
            path = _free_name(folder, stem, ext)
            os.replace(tmp, path)
        tmp = None
        use = accept_path(path, root, now)
    except (OSError, ValueError) as e:
        return 400, {"error": str(e)}
    finally:
        if tmp and os.path.exists(tmp):
            os.remove(tmp)
    info = photo_info(use)
    info["name"] = name
    return 200, {"photo": info}


def act_info(body):
    """화면을 다시 열었을 때 저장해 둔 사진들이 아직 있는지 → (HTTP 코드, 응답)."""
    paths = body.get("paths") if isinstance(body, dict) else None
    if not isinstance(paths, list) or len(paths) > ROWS_MAX:
        return 400, {"error": "사진 목록이 이상해요."}
    return 200, {"photos": [photo_info(p if isinstance(p, str) else "") for p in paths]}


# ── 만들기 ──────────────────────────────────────────────────

def _sep(a, b):
    """두 칸 사이 거리 — 블리드가 겹치지 않으려면 둘 중 큰 쪽 틈이 블리드×2 이상이어야 한다 (겹치면 음수)."""
    dx = max(b["x"] - (a["x"] + a["w"]), a["x"] - (b["x"] + b["w"]))
    dy = max(b["y"] - (a["y"] + a["h"]), a["y"] - (b["y"] + b["h"]))
    return max(dx, dy)


def out_paths(root, now=None):
    """이번에 만들 .ai · .pdf 경로 (같은 초에 또 누르면 _2 …)."""
    now = now or datetime.datetime.now()
    folder = day_dir(root, now)
    base = "PHOTOPRINT_%s" % now.strftime("%H%M%S")
    k, name = 2, base
    while os.path.exists(os.path.join(folder, name + ".ai")) or os.path.exists(os.path.join(folder, name + ".pdf")):
        name = "%s_%d" % (base, k)
        k += 1
    return os.path.join(folder, name + ".ai"), os.path.join(folder, name + ".pdf")


def build_launch(root, body, now=None):
    """화면 값 → (launch, 요약, (ai, pdf)). 이상하면 ValueError (화면에 그대로 보여 줄 문장).

    body = { paper: "letter"|"a4", land, crop, bleed, marks, margin, gap,
             rows: [{ path, name, w, h, unit }], pages: [[{ r, x, y, w, h }]] }   — mm, 용지 왼쪽 위 원점.
    """
    if not isinstance(body, dict):
        raise ValueError("요청이 이상해요.")
    paper = PAPERS.get(str(body.get("paper") or ""))
    if not paper:
        raise ValueError("용지는 Letter 나 A4 만 돼요.")
    land = bool(body.get("land"))
    W, H = (paper[2], paper[1]) if land else (paper[1], paper[2])
    crop = bool(body.get("crop"))
    bleed = _num(body.get("bleed", 0), 0, BLEED_MAX_MM, "블리드")
    margin = _num(body.get("margin", 5), 0, MARGIN_MAX_MM, "여백")
    gap = _num(body.get("gap", 3), 0, MARGIN_MAX_MM, "간격")
    marks = body.get("marks")
    if marks not in MARKS:
        raise ValueError("자르기 표시 값이 이상해요.")

    rows_in = body.get("rows")
    if not isinstance(rows_in, list) or not rows_in or len(rows_in) > ROWS_MAX:
        raise ValueError("사진 목록이 비었거나 너무 길어요.")
    rows = []
    for r in rows_in:
        if not isinstance(r, dict):
            raise ValueError("사진 목록이 이상해요.")
        path = r.get("path")
        if not photo_path_ok(path):
            raise ValueError("사진 파일을 못 찾았어요: %s" % nfc(os.path.basename(str(path or "?"))))
        name = nfc(str(r.get("name") or os.path.basename(path)))[:NAME_MAX]
        w = _num(r.get("w"), SIZE_MIN_MM, max(W, H), "사진 가로")
        h = _num(r.get("h"), SIZE_MIN_MM, max(W, H), "사진 세로")
        rows.append({"file": path, "name": name, "w": round(w, 3), "h": round(h, 3), "unit": 1 if r.get("unit") == 1 else 0})

    pages_in = body.get("pages")
    if not isinstance(pages_in, list) or len(pages_in) > PAGES_MAX:
        raise ValueError("장 수가 이상해요 (%d장까지)." % PAGES_MAX)
    pages, total, min_sep = [], 0, None
    for pi, items_in in enumerate(pages_in):
        if not isinstance(items_in, list):
            raise ValueError("배치가 이상해요.")
        items = []
        for it in items_in:
            if not isinstance(it, dict):
                raise ValueError("배치가 이상해요.")
            e = it.get("r")
            if not isinstance(e, int) or isinstance(e, bool) or not 0 <= e < len(rows):
                raise ValueError("배치가 사진 목록과 안 맞아요.")
            x = _num(it.get("x"), -TOL_MM, W, "자리")
            y = _num(it.get("y"), -TOL_MM, H, "자리")
            w = _num(it.get("w"), SIZE_MIN_MM, W, "칸 크기")
            h = _num(it.get("h"), SIZE_MIN_MM, H, "칸 크기")
            rw, rh = rows[e]["w"], rows[e]["h"]
            if not ((abs(w - rw) < 0.05 and abs(h - rh) < 0.05) or (abs(w - rh) < 0.05 and abs(h - rw) < 0.05)):
                raise ValueError("칸 크기가 사진 크기와 안 맞아요: %s" % rows[e]["name"])
            if x < -TOL_MM or y < -TOL_MM or x + w > W + TOL_MM or y + h > H + TOL_MM:
                raise ValueError("%d장째 — 용지 밖으로 나간 사진이 있어요: %s" % (pi + 1, rows[e]["name"]))
            cell = {"e": e, "x": round(x, 3), "y": round(y, 3), "w": round(w, 3), "h": round(h, 3)}
            for o in items:
                s = _sep(cell, o)
                if s < -TOL_MM:
                    raise ValueError("%d장째 — 겹친 사진이 있어요: %s · %s" % (pi + 1, rows[e]["name"], rows[o["e"]]["name"]))
                min_sep = s if min_sep is None else min(min_sep, s)
            items.append(cell)
        total += len(items)
        if items:
            pages.append(items)
    if not pages:
        raise ValueError("용지에 놓인 사진이 없어요.")
    if total > ITEMS_MAX:
        raise ValueError("사진 칸이 너무 많아요 (%d칸까지)." % ITEMS_MAX)

    # 블리드(꽉 채우기에서 칸 밖으로 1mm 더 그리는 것)가 이웃 칸을 덮지 않게 칸 사이 틈의 절반까지 줄인다.
    eff = 0.0
    if crop and bleed > 0:
        eff = bleed if min_sep is None else max(0.0, min(bleed, min_sep / 2.0))
    ai, pdf = out_paths(root, now)
    launch = {"photoprint": 1, "paperW": W, "paperH": H, "land": land, "crop": crop, "bleed": round(eff, 3),
              "marks": marks, "margin": margin, "gap": gap, "rows": rows, "pages": pages,
              "out": {"ai": ai, "pdf": pdf}}
    summary = "%s %s · %d장 · 사진 %d칸" % (paper[0], "가로" if land else "세로", len(pages), total)
    return launch, summary, (ai, pdf)


# ── 만든 것 ─────────────────────────────────────────────────

def list_outputs(root, today=None):
    """최근 만든 것 (새것부터) — [{base, day, ai, pdf, at}]. pdf = "" 없음 · "ok" · "stale"(.ai 가 더 새로움)."""
    today = today or datetime.date.today()
    rows = []
    for k in range(OUTPUT_DAYS):
        day = (today - datetime.timedelta(days=k)).isoformat()
        folder = os.path.join(root, day)
        try:
            names = os.listdir(folder)
        except OSError:
            continue
        bases = sorted(set(os.path.splitext(n)[0] for n in names
                           if n.startswith("PHOTOPRINT_") and _ext(n) in (".ai", ".pdf")), reverse=True)
        for b in bases:
            ai, pdf = os.path.join(folder, b + ".ai"), os.path.join(folder, b + ".pdf")
            at_ai = os.path.getmtime(ai) if os.path.isfile(ai) else 0.0
            at_pdf = os.path.getmtime(pdf) if os.path.isfile(pdf) else 0.0
            rows.append({"base": b, "day": day, "ai": bool(at_ai),
                         "pdf": "" if not at_pdf else ("ok" if at_pdf >= at_ai - 1 else "stale"),
                         "at": datetime.datetime.fromtimestamp(max(at_ai, at_pdf)).strftime("%m-%d %H:%M")})
            if len(rows) >= OUTPUT_MAX:
                return rows
    return rows


def output_file(root, day, base, what):
    """`최근 만든 것` 의 파일 경로 — 그 폴더에 실제로 있는 이름만. what = ai | pdf | folder. 없으면 None."""
    if not re.fullmatch(r"\d{4}-\d\d-\d\d", str(day or "")):
        return None
    folder = os.path.join(root, day)
    if what == "folder":
        return folder if os.path.isdir(folder) else None
    if what not in ("ai", "pdf") or not re.fullmatch(r"PHOTOPRINT_\d{6}(_\d{1,3})?", str(base or "")):
        return None
    path = os.path.join(folder, base + "." + what)
    return path if os.path.isfile(path) else None


def page_html():
    """화면 HTML — 요청마다 읽는다 (고치고 새로고침하면 바로 반영)."""
    with open(PAGE_FILE, "r", encoding="utf-8") as f:
        return f.read()


def engine_js(composed, jsx_path):
    """Everstory_photoprint.jsx → 브라우저 엔진 (window.EverstoryPhotoprint).

    추출은 구성 화면의 composed_preview.extract_engine 그대로 (두 칸 들여쓴 최상위 function · 대문자 var) — 이름표만 바꾼다.
    """
    with open(jsx_path, "r", encoding="utf-8") as f:
        js = composed.extract_engine(f.read())
    marker = "window.EverstoryComposed = (function () {"
    if marker not in js:
        raise OSError("엔진 추출 형식이 바뀌었어요 (composed_preview.extract_engine)")
    return (js.replace(marker, "window.EverstoryPhotoprint = (function () {", 1)
              .replace("Everstory_range.jsx 에서 자동 추출 (composed_preview.py)",
                       "Everstory_photoprint.jsx 에서 자동 추출 (photoprint_board.py)", 1))
