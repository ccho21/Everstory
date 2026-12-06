#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""주문 인테이크 웹 UI — 브라우저에 창을 띄운다.

tkinter 를 안 쓰는 이유: 이 맥은 macOS 26 인데 시스템 Tk 가 8.5.9(2010년) 라
창이 하얗게만 뜬다. 새 파이썬 설치는 의존성 추가라 피했다.
http.server 는 표준 라이브러리라 설치할 게 없고, 렌더링은 브라우저가 한다.

로직은 intake.py 를 **모듈로 불러** 그대로 쓴다 — 사본을 두면 갈라진다.

  python3 webui.py
"""

import glob
import importlib.util
import io
import json
import os
import re
import secrets
import socket
import subprocess
import sys
import threading
import time
import webbrowser
# 연결마다 스레드 — 한 줄 서버는 브라우저가 미리 열어 두고 요청을 안 보내는 빈 연결 하나에 통째로 멈춘다.
# 2026-10-13 실측: 앱 창(WKWebView)에서 '← 주문 보드' 이동이 29초 멈췄다 (서버가 빈 연결을 읽으며 기다리는 동안
# 진짜 요청이 대기열에 묶임). 앱 브리지도 webui.HTTPServer 를 쓰므로 이름은 그대로 둔다.
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer as HTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))


def _load_sibling(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, name + ".py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


intake = _load_sibling("intake")
composed = _load_sibling("composed_preview")   # '구성' 화면 (Composed 미리보기) — composed_preview.py
sheet_print = _load_sibling("sheet_print")     # 시트 PDF 를 프린터로 바로 (PDF 칸의 '인쇄') — sheet_print.py
photoprint = _load_sibling("photoprint_board")  # 툴바 '사진 인화' 화면 (사각 사진 Letter·A4 배치) — photoprint_board.py

TOKEN = secrets.token_urlsafe(16)   # 다른 로컬 페이지가 이 서버를 두드리지 못하게

# ── 다음 단계 앱으로 넘기는 다리 ─────────────────────────────────
# 보드는 상태만 보여주는 게 아니라 각 Phase 의 앱을 대상 폴더까지 챙겨서 열어준다.
# 작업 자체(누끼·다이얼로그 확인·인쇄)는 지금처럼 앱 안에서 수동 — 여는 수고만 없앤다.

REPO_DIR = os.path.abspath(os.path.join(HERE, "..", ".."))
MIXED_JSX = os.path.join(REPO_DIR, "Everstory_mixed.jsx")
RANGE_JSX = os.path.join(REPO_DIR, "Everstory_range.jsx")
LABELS_JSX = os.path.join(REPO_DIR, "Everstory_address_labels.jsx")
PDF_JSX = os.path.join(REPO_DIR, "Everstory_export_pdf.jsx")
RING_JSX = os.path.join(REPO_DIR, "Everstory_ring.jsx")
XMAS_JSX = os.path.join(REPO_DIR, "Everstory_xmas.jsx")
BDAY_JSX = os.path.join(REPO_DIR, "Everstory_birthday.jsx")
SCRIPT_JSX = {"ring": RING_JSX, "xmas": XMAS_JSX, "bday": BDAY_JSX}   # '구성' 화면 스크립트 드롭다운 → .jsx (bday = Special Day)
# 주문 폴더 위치. main() 의 --projects 로만 바꾼다 (개발·테스트용).
PROJECTS_DIR = os.path.join(REPO_DIR, "projects")
# '사진 인화' — 끌어다 놓은 사진 사본·HEIC 의 JPG 사본·만든 .ai/.pdf 가 날짜 폴더로 쌓인다 (주문 폴더와 무관, gitignore).
PHOTOPRINT_JSX = os.path.join(REPO_DIR, "Everstory_photoprint.jsx")
PHOTOPRINT_DIR = os.path.join(REPO_DIR, "photoprint")
# '구성' 화면에서 같은 요청을 연달아 누르면 한 번만 보낸다 (Illustrator 시트가 두 벌 생기지 않게).
COMPOSED_REPEAT_SEC = 8.0
_LAST_MAKE = {"key": None, "at": 0.0}
_MAKE_LOCK = threading.Lock()   # 요청마다 스레드라 같은 요청 두 개가 동시에 확인을 통과하지 않게


def photoshop_app():
    """설치된 Photoshop .app 경로. 연도 폴더가 바뀌어도 찾도록 glob."""
    apps = sorted(glob.glob("/Applications/Adobe Photoshop*/Adobe Photoshop*.app"))
    if apps:
        return apps[-1]
    return None


DRY_LAUNCH_DIR = ""     # --dry-launch (개발용): 비어 있지 않으면 Illustrator 를 띄우지 않는다
# 시트는 Illustrator 2026 에서 만든다 (2026-12-03 사용자 결정 — 커터 플러그인 MacSign 이 2026 에만 있다).
# 2026·2027 은 번들 id 가 같아서 id 로 부르면 떠 있는 쪽(둘 다 꺼져 있으면 아무 쪽)으로 간다 → 경로로 지목한다.
ILLUSTRATOR_APP = "/Applications/Adobe Illustrator 2026/Adobe Illustrator.app"
ILLUSTRATOR_ID = "com.adobe.illustrator"


def illustrator_target():
    """osascript 의 `tell application …` 대상. 2026 이 그 자리에 없으면 예전처럼 id 로 부른다."""
    if os.path.isdir(ILLUSTRATOR_APP):
        return 'application "%s"' % ILLUSTRATOR_APP
    return 'application id "%s"' % ILLUSTRATOR_ID


def launch_illustrator(script_path, launch, extra=None):
    """Illustrator 에서 .jsx 를 실행한다. 인자(대상 폴더 등)는 `$.global` 로 넘긴다.

    파일 핸드오프를 안 쓰는 이유: 고객명이 든 경로를 디스크에 안 남기고, 실행이
    실패해도 상한 핸드오프 파일이 남아 다음 수동 실행을 오염시키는 일이 없다
    (.jsx 쪽은 읽자마자 $.global 을 지운다 — consume-once).
    이스케이프는 json.dumps 가 맡는다 — 기본 ensure_ascii 라 산출이 ASCII 뿐이고,
    JSON 문자열 리터럴은 ExtendScript 문자열 리터럴로도 유효하다.
    다이얼로그가 떠 있는 동안 osascript 가 블록되므로 기다리지 않는다(Popen).
    extra = 스크립트별 전역 {"__EVERSTORY_RING_OPTS__": {...}} — 같은 방식으로 넘기고 .jsx 가 읽자마자 지운다.
    """
    if DRY_LAUNCH_DIR:
        # 개발용 (--dry-launch) — Illustrator 를 건드리지 않고 넘길 값만 남긴다. 운영 보드는 이 값을 켜지 않는다.
        os.makedirs(DRY_LAUNCH_DIR, exist_ok=True)
        with open(os.path.join(DRY_LAUNCH_DIR, "launch_%d.json" % int(time.time() * 1000)), "w", encoding="utf-8") as f:
            json.dump({"script": script_path, "launch": launch, "extra": extra or {}}, f, ensure_ascii=False, indent=1)
        return
    pre = "".join("$.global.%s = %s; " % (k, json.dumps(v)) for k, v in (extra or {}).items())
    js = "%s$.global.__EVERSTORY_LAUNCH__ = %s; $.evalFile(new File(%s));" % (
        pre, json.dumps(launch), json.dumps(script_path))
    osa = ('with timeout of 86400 seconds\n'
           'tell %s\n'
           '  activate\n'
           '  do javascript "%s"\n'
           'end tell\n'
           'end timeout') % (illustrator_target(), js.replace("\\", "\\\\").replace('"', '\\"'))
    subprocess.Popen(["osascript", "-e", osa],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def unpaired_originals(project_dir):
    """01_original 사진 중 02_cutout 페어가 아직 없는 것들 (누끼 남은 사진).

    원본 순번 NN 과 페어 base 의 NN 을 잇는다. 실폴더에서 확인한 이름 변형:
      원본   `01_BIG_1-1.jpg` (인테이크) · `1.jpg` (구 폴더 수동)
      페어   `{폴더명}_01_BIG` (UXP 자동 버튼, 버킷 붙음) · `{폴더명}_01` (버킷 없음)
    NN 을 못 읽는 원본은 판정 불가라 항상 포함 — 다시 열리는 쪽이 빠뜨리는
    쪽보다 낫다.
    """
    orig_dir = os.path.join(project_dir, "01_original")
    done = set()
    for base in intake.cutout_pairs(project_dir):
        m = re.search(r"_(\d+)(?:_[A-Za-z]+)?$", base)
        if m:
            done.add(int(m.group(1)))
    todo = []
    for n in sorted(intake._listdir(orig_dir)):
        if n.rsplit(".", 1)[-1].lower() not in intake.PHOTO_EXTS:
            continue
        m = re.match(r"(\d+)[._-]", n)
        if m and int(m.group(1)) in done:
            continue
        todo.append(os.path.join(orig_dir, n))
    return todo


def pair_cleans(project_dir):
    """02_cutout 페어의 누끼(_clean.psd) 경로 — 번호 순. 행 버튼 '합치기' 가 연다.
    한쪽만 있는 _clean.psd 는 뺀다 (페어 = intake.cutout_pairs 와 같은 기준)."""
    def num(base):
        m = re.search(r"_(\d+)(?:_[A-Za-z]+)?$", base)
        return (int(m.group(1)) if m else float("inf"), base)
    cut_dir = os.path.join(project_dir, "02_cutout")
    return [os.path.join(cut_dir, b + "_clean.psd")
            for b in sorted(intake.cutout_pairs(project_dir), key=num)]


class Args(object):
    def __init__(self, **kw):
        self.shop = os.environ.get("SHOPIFY_SHOP", intake.DEFAULT_SHOP)
        self.api_version = os.environ.get("SHOPIFY_API_VERSION", intake.DEFAULT_API_VERSION)
        self.projects_dir = PROJECTS_DIR
        self.folder = None
        self.dry_run = False
        self.force = False
        self.scan = 50
        for k, v in kw.items():
            setattr(self, k, v)


# 진행 열은 폴더만 읽으면 되므로 폴링 때마다 다시 읽는다. 매번 읽으면 낭비라 이만큼만 캐시.
# 짧게 둔 이유: 포토샵에서 누끼 하나 저장하고 브라우저를 봤을 때 이미 반영돼 있어야 한다.
PROGRESS_TTL = 2.0


class State(object):
    def __init__(self):
        self.lock = threading.Lock()
        self.rows = []
        self.orders = []
        self.archived = {}
        self.log = []
        self.busy = False
        self.note = "준비됨"
        self.progress_at = 0.0
        # 오류 메시지는 진행 요약이 덮어쓰면 안 된다 — 운영자가 못 보고 지나간다.
        self.sticky = False
        # 새 주문 확인 (R3.1) — 지난번 목록에 없던 주문번호. 보드 맨 위 한 줄로 알리고, 받거나 '확인' 을 누르면 지운다.
        self.known = None          # 지금까지 본 주문번호 (None = 아직 한 번도 못 불러옴)
        self.fresh = []
        self.checked_at = ""       # 마지막으로 Shopify 를 확인한 시각 (표시용)

    def refresh_progress(self):
        """폴더만 다시 읽어 진행 열을 갱신한다. **네트워크 없음.**

        포토샵·일러스트로 작업하는 동안 보드가 알아서 따라오게 하려는 것.
        주문 조회는 Shopify API 를 때리므로 여기서 하지 않는다 (새로고침 버튼 담당).
        """
        if self.busy:
            return
        now = time.time()
        with self.lock:
            if not self.rows or now - self.progress_at < PROGRESS_TTL:
                return
            self.progress_at = now
            rows = self.rows
        for r in rows:
            if not r["folderPath"]:
                continue
            fill_progress(r, intake.project_progress(r["folderPath"]))
        if not self.sticky:
            self.note = summary_note(rows)

    def emit(self, text):
        with self.lock:
            self.log.append(text)
            if len(self.log) > 4000:
                del self.log[:2000]

    def snapshot(self, since):
        with self.lock:
            return {
                "rows": self.rows,
                "busy": self.busy,
                "note": self.note,
                "fresh": self.fresh,
                "checkedAt": self.checked_at,
                "log": self.log[since:],
                "logLen": len(self.log),
            }


STATE = State()


class Writer(object):
    """intake 가 print 로 내는 진행 상황을 로그 버퍼로 흘린다."""

    def __init__(self, buf=None):
        self.buf = ""

    def write(self, s):
        if not s:
            return
        self.buf += s
        while "\n" in self.buf:
            line, self.buf = self.buf.split("\n", 1)
            STATE.emit(line)

    def flush(self):
        if self.buf:
            STATE.emit(self.buf)
            self.buf = ""


def fill_progress(row, prog):
    """project_progress -> 표의 두 칸(누끼·시트) 텍스트와 색.

    ok   = 그 단계 끝남 / wait = 다음에 손볼 것 / none = 셀 것이 없음(사진 유실 등).
    사진이 0장인 주문은 wait 로 두지 않는다 — CDN 만료로 영영 못 받는 주문이 대기
    목록에 상주하면 **진짜 할 일이 잡음에 묻힌다** (intake.py 의 ⚠ / ❌ 구분과 같은 이유).
    """
    o, p, sh = prog["originals"], prog["pairs"], prog["sheets"]
    row["originals"], row["pairs"], row["sheets"] = o, p, sh
    if not o:
        row["cutText"], row["cutKind"] = "—", "none"
    else:
        row["cutText"] = "%d/%d" % (p, o)
        row["cutKind"] = "ok" if p >= o else "wait"
    if sh:
        row["sheetText"], row["sheetKind"] = str(sh), "ok"
    elif o and p >= o:
        row["sheetText"], row["sheetKind"] = "—", "wait"
    else:
        # 누끼가 덜 끝났으면 **지금 할 일은 누끼다.** 시트까지 같이 대기로 세면 한 주문이
        # 두 번 세어져 "지금 손볼 것 N건" 이 부풀고, 그 숫자를 안 믿게 된다.
        row["sheetText"], row["sheetKind"] = "—", "none"


def row_closed(row):
    """발송이 끝났거나 취소된 주문 — 표에서 접고, 손볼 것으로 세지 않는다 (S7)."""
    return row.get("shipKind") in ("shipped", "cancelled")


def summary_note(rows):
    """지금 손볼 것이 몇 건인지 한 줄로. 단계 순서대로 읽힌다.

    사진 받기는 발송 여부와 상관없이 센다 (CDN 이 90일 뒤 지운다). 누끼·시트·인쇄·컷은 발송 전 주문만.
    """
    bits = ["주문 %d건" % len(rows)]
    live = [r for r in rows if not row_closed(r)]
    for label, pool, key, val in (("안 받음", rows, "kind", "new"),
                                  ("못 받은 사진", rows, "kind", "retry"),
                                  ("누끼 대기", live, "cutKind", "wait"),
                                  ("시트 대기", live, "sheetKind", "wait"),
                                  ("인쇄 대기", live, "postKind", "print"),
                                  ("컷 대기", live, "postKind", "cut")):
        n = sum(1 for r in pool if r.get(key) == val)
        if n:
            bits.append("%s %d" % (label, n))
    if len(bits) == 1:
        bits.append("전부 처리됨")
    return " · ".join(bits)


def build_rows(orders, archived):
    rows = []
    for o in orders:
        photos, _, _ = intake.parse_photos(o)
        nm = o.get("name") or "?"
        rec = archived.get(nm)
        if rec is None:
            state, kind, folder = "안 받음", "new", None
        elif rec.get("failed"):
            # 잠깐 못 받은 사진 — '전부 받기' 가 다시 받는다 (받은 사진은 건너뛴다).
            state = "못 받은 사진 %d장 — 다시 받기" % rec["failed"]
            kind, folder = "retry", rec["folder"]
        elif rec["lost"]:
            state = "일부 유실 %d장" % rec["lost"]
            kind, folder = "lost", rec["folder"]
        else:
            state, kind, folder = "완료", "done", rec["folder"]
        row = {
            "name": nm,
            "customer": intake.customer_label(o),
            "date": (o.get("createdAt") or "")[:10],
            "photos": len(photos),
            "state": state,
            "kind": kind,
            "folder": os.path.basename(folder) if folder else "",
            "folderPath": folder or "",
        }
        row["shipKind"], row["ship"] = intake.ship_state(o)
        # 진행(누끼·시트)은 매니페스트가 아니라 폴더에서 읽는다 — Phase A/B 산출물은
        # 인테이크가 만드는 것이 아니라 매니페스트에 기록이 없다.
        fill_progress(row, intake.project_progress(folder) if folder
                      else {"originals": 0, "pairs": 0, "sheets": 0})
        fill_marks(row, composed.board_marks(folder) if folder else {})
        rows.append(row)
    return rows


def fill_marks(row, marks):
    """인쇄함·컷함 체크(_board.json) -> 표의 두 칸 + 다음에 할 일(postKind: print 인쇄할 것 / cut 자를 것 / "")."""
    row["printed"], row["cut"] = marks.get("printed") or "", marks.get("cut") or ""
    if not row.get("sheets"):
        row["postKind"] = ""
    elif not row["printed"]:
        row["postKind"] = "print"
    elif not row["cut"]:
        row["postKind"] = "cut"
    else:
        row["postKind"] = ""


def act_mark(name, mark, on):
    """행의 '인쇄'·'컷' 체크 — 주문 폴더의 _board.json 에 적고 표를 바로 고친다."""
    folder = find_folder(name)
    if not folder:
        return 400, {"error": "주문 폴더를 못 찾았어요."}
    try:
        marks = composed.mark_board(folder, mark, bool(on))
    except ValueError as e:
        return 400, {"error": str(e)}
    show_marks(name, marks)
    return 200, {"ok": True, "marks": marks}


def show_marks(name, marks):
    """그 주문 줄의 인쇄·컷 칸과 맨 위 한 줄을 바로 고친다 (2초 갱신은 진행 열만 다시 읽는다)."""
    with STATE.lock:
        for r in STATE.rows:
            if r["name"] == name:
                fill_marks(r, marks)
        if not STATE.sticky:
            STATE.note = summary_note(STATE.rows)


_JOB_LOCK = threading.Lock()   # 요청마다 스레드라 busy 확인과 세우기를 한 번에 (작업이 두 개 겹쳐 돌지 않게)


def run_job(fn, note):
    """백그라운드로 돌리면서 stdout 을 로그로 돌린다."""
    with _JOB_LOCK:
        if STATE.busy:
            return False
        STATE.busy = True
    STATE.note = note
    STATE.sticky = False

    def wrapped():
        old = sys.stdout
        w = Writer()
        sys.stdout = w
        try:
            fn()
        except SystemExit as e:
            STATE.emit("")
            STATE.emit("⚠ " + str(e))
            STATE.note = "오류 — 아래 로그 확인"
            STATE.sticky = True
        except Exception as e:  # noqa: BLE001
            STATE.emit("")
            STATE.emit("⚠ %s: %s" % (type(e).__name__, e))
            STATE.note = "오류 — 아래 로그 확인"
            STATE.sticky = True
        finally:
            w.flush()
            sys.stdout = old
            STATE.busy = False

    threading.Thread(target=wrapped, daemon=True).start()
    return True


def note_new_orders(orders):
    """새로 보인 주문번호를 STATE.fresh 에 더한다 -> 이번에 새로 보인 것. 처음 불러올 때는 기준만 잡는다."""
    names = [o.get("name") or "" for o in orders if o.get("name")]
    with STATE.lock:
        first = STATE.known is None
        known = STATE.known or set()
        new = [n for n in names if n not in known]
        STATE.known = known | set(names)
        STATE.checked_at = time.strftime("%H:%M")
        if first:
            return []
        for n in new:
            if n not in STATE.fresh:
                STATE.fresh.append(n)
        return new


def job_refresh():
    args = Args()
    orders = intake.fetch_orders(args, None, 25)
    archived = intake.archived_orders(args.projects_dir)
    new = note_new_orders(orders)
    STATE.orders = orders
    STATE.archived = archived
    STATE.rows = build_rows(orders, archived)
    STATE.progress_at = time.time()
    STATE.note = summary_note(STATE.rows)
    if new:
        notify("새 주문 %d건" % len(new), ", ".join(new))


# 새 주문 확인 (A6) — 보드가 켜져 있는 동안 이 간격으로 주문 목록만 다시 읽는다 (읽기만 · 사진은 받지 않는다).
AUTO_CHECK_SEC = 300
AUTO_CHECK = {"on": False}


def notify(title, text):
    """macOS 알림 한 줄 (주문번호만 — 고객 이름은 싣지 않는다). 개발용 --dry-launch 에서는 띄우지 않는다."""
    if DRY_LAUNCH_DIR:
        return
    osa = "display notification %s with title %s" % (json.dumps(text), json.dumps("Everstory 주문 보드 — " + title))
    try:
        subprocess.Popen(["osascript", "-e", osa], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except OSError:
        pass


def auto_check_loop():
    """AUTO_CHECK_SEC 마다 주문 목록을 조용히 다시 읽는다. 다른 작업이 돌고 있으면 이번은 건너뛴다.

    조용히 = 로그·안내 줄을 건드리지 않는다 (5분마다 '불러오는 중' 이 깜빡이지 않게). 실패해도 조용히 넘어간다 —
    네트워크가 잠깐 끊긴 것까지 오류로 띄우면 진짜 오류가 묻힌다. 다음 차례나 '새로고침' 이 다시 본다.
    """
    while AUTO_CHECK["on"]:
        time.sleep(AUTO_CHECK_SEC)
        if not AUTO_CHECK["on"]:
            return
        with _JOB_LOCK:
            if STATE.busy:
                continue
            STATE.busy = True
        old = sys.stdout
        sys.stdout = io.StringIO()
        try:
            job_refresh()
        except (SystemExit, Exception):  # noqa: BLE001
            pass
        finally:
            sys.stdout = old
            STATE.busy = False


def find_folder(name):
    with STATE.lock:
        for r in STATE.rows:
            if r["name"] == name and r["folderPath"]:
                return r["folderPath"]
    return None


def act_photoshop(name):
    """행 버튼 '누끼' — 누끼 안 된 원본만 Photoshop 으로 연다. 앱만 열어줄 뿐,
    누끼·저장(UXP 패널)은 지금처럼 수동."""
    folder = find_folder(name)
    if not folder:
        STATE.emit("⚠ %s — 폴더가 없다 (먼저 주문을 받을 것)." % name)
        return
    app = photoshop_app()
    if not app:
        STATE.emit("⚠ Photoshop 을 /Applications 에서 못 찾았다.")
        return
    todo = unpaired_originals(folder)
    if not todo:
        STATE.emit("%s — 누끼 남은 사진 없음 (전부 페어 있음)." % name)
        return
    subprocess.Popen(["open", "-a", app] + todo,
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    STATE.emit("%s — 사진 %d장을 Photoshop 으로 열었다. 저장은 UXP 패널의 '자동' 버튼."
               % (name, len(todo)))


def act_combine(name):
    """행 버튼 '합치기' — 02_cutout 의 누끼(_clean.psd)를 Photoshop 으로 연다. 일러스트를
    골라 나란히 놓고 01_original 에 새 원본으로 저장하는 건 UXP 패널의 '일러스트 합치기'
    버튼이 한다 — 보드는 Photoshop 을 조작하지 못해 '누끼' 버튼처럼 여는 것까지만."""
    folder = find_folder(name)
    if not folder:
        STATE.emit("⚠ %s — 폴더가 없다 (먼저 주문을 받을 것)." % name)
        return
    app = photoshop_app()
    if not app:
        STATE.emit("⚠ Photoshop 을 /Applications 에서 못 찾았다.")
        return
    cleans = pair_cleans(folder)
    if not cleans:
        STATE.emit("%s — 누끼 페어가 없다 (먼저 누끼)." % name)
        return
    subprocess.Popen(["open", "-a", app] + cleans,
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    STATE.emit("%s — 누끼 %d장을 Photoshop 으로 열었다. 얼굴 탭에서 패널의 '일러스트 합치기'"
               " → 01_original 에 새 원본." % (name, len(cleans)))


def act_sheet(name):
    """행 버튼 '시트' — Everstory_mixed.jsx 를 Illustrator 로 열되 폴더 선택을
    건너뛰게 대상 02_cutout 을 $.global 로 넘긴다. 이후 다이얼로그는 기존 그대로."""
    folder = find_folder(name)
    if not folder:
        STATE.emit("⚠ %s — 폴더가 없다 (먼저 주문을 받을 것)." % name)
        return
    prog = intake.project_progress(folder)
    if not prog["pairs"]:
        # 페어 0장으로 Illustrator 를 띄우면 알림만 보고 돌아온다 — 여기서 끊는 게 빠르다.
        STATE.emit("⚠ %s — 누끼 페어가 없다. 포토샵(누끼 버튼) 먼저." % name)
        return
    target = os.path.join(folder, "02_cutout")
    if not os.path.isdir(target):
        target = folder
    launch_illustrator(MIXED_JSX, {"inputFolder": target})
    STATE.emit("%s — Illustrator 로 넘김 (페어 %d장). 다이얼로그에서 확인만 하면 된다."
               % (name, prog["pairs"]))


# ── 인쇄용 PDF (R5) ──────────────────────────────────────────────
# 대상 = 사용자가 Illustrator 에서 다듬고 저장한 03_output/*.ai. 보드가 고른 파일만 Everstory_export_pdf.jsx 에 넘기고,
# 같은 이름 .pdf 가 생기면 Acrobat 으로 연다. PDF 가 .ai 보다 오래됐으면 '낡음' 으로 알린다.
PDF_WAIT_SEC = 600          # 내보내기를 기다리는 시간 (시트 하나가 30MB 안팎 — 여러 장이면 몇 분)
PDF_FILES_MAX = 12          # 한 번에 내보내는 시트 수


def acrobat_app():
    apps = sorted(glob.glob("/Applications/Adobe Acrobat*/Adobe Acrobat*.app"))
    return apps[-1] if apps else None


def sheet_files(folder):
    """03_output 의 .ai 시트 — 최근 것부터. pdf = "" 없음 / "ok" 있음 / "stale" .ai 가 더 새로움 (다시 내보낼 것)."""
    out_dir = os.path.join(folder, "03_output")
    rows, prints = [], composed.board_prints(folder)
    for n in intake._listdir(out_dir):
        if not n.lower().endswith(".ai"):
            continue
        ai = os.path.join(out_dir, n)
        pdf = ai[:-3] + ".pdf"
        try:
            at = os.path.getmtime(ai)
        except OSError:
            continue
        state, pdf_at = "", 0.0
        if os.path.isfile(pdf):
            pdf_at = os.path.getmtime(pdf)
            state = "ok" if pdf_at >= at else "stale"
        rows.append({"file": n, "at": time.strftime("%m-%d %H:%M", time.localtime(at)), "mtime": at, "pdf": state, "pdfMtime": pdf_at,
                     "pdfAt": time.strftime("%m-%d %H:%M", time.localtime(pdf_at)) if pdf_at else "",
                     "printAt": prints[n]["sentAt"][5:16].replace("T", " ") if n in prints else ""})
    rows.sort(key=lambda r: (-r["mtime"], r["file"]))
    return rows


def _sheet_paths(name, files):
    """주문 이름 + 파일 이름들 -> (03_output 경로, [그 폴더에 실제로 있는 .ai 이름]). 이름만 받는다 (경로 조각은 버린다)."""
    folder = find_folder(name)
    if not folder:
        return None, []
    have = set(r["file"] for r in sheet_files(folder))
    picked = []
    for f in files or []:
        f = str(f)
        if f in have and f not in picked:
            picked.append(f)
    return os.path.join(folder, "03_output"), picked


def open_pdf(path):
    """PDF 를 Acrobat 으로 (없으면 기본 앱으로) 연다. 개발용 --dry-launch 에서는 열지 않는다."""
    if DRY_LAUNCH_DIR:
        return
    app = acrobat_app()
    subprocess.Popen(["open", "-a", app, path] if app else ["open", path],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def watch_pdfs(paths, since, wait=PDF_WAIT_SEC, tick=1.0):
    """내보낸 PDF 가 생기는 대로(since 뒤에 적힌 것) 연다 -> 연 경로들. 다 열었거나 wait 초가 지나면 끝."""
    todo, opened, end = list(paths), [], time.time() + wait
    while todo and time.time() < end:
        for p in list(todo):
            try:
                ready = os.path.getmtime(p) >= since and os.path.getsize(p) > 0
            except OSError:
                ready = False
            if ready:
                todo.remove(p)
                opened.append(p)
                open_pdf(p)
        if todo:
            time.sleep(tick)
    return opened


def act_pdf(body):
    """행의 'PDF' — 고른 시트를 Illustrator 로 넘겨 PDF 로 저장하게 하고, 생기면 Acrobat 으로 연다."""
    out_dir, files = _sheet_paths(str(body.get("name") or ""), body.get("files"))
    if not out_dir:
        return 400, {"error": "주문 폴더를 못 찾았어요."}
    if not files:
        return 400, {"error": "내보낼 시트를 고르세요."}
    if len(files) > PDF_FILES_MAX:
        return 400, {"error": "한 번에 %d개까지 내보내요." % PDF_FILES_MAX}
    since = time.time() - 1.0          # 파일 시스템 시각 오차만큼 여유
    launch_illustrator(PDF_JSX, {"files": [os.path.join(out_dir, f) for f in files]})
    pdfs = [os.path.join(out_dir, f[:-3] + ".pdf") for f in files]
    if not DRY_LAUNCH_DIR:
        threading.Thread(target=watch_pdfs, args=(pdfs, since), daemon=True).start()
    STATE.emit("%s — 시트 %d개를 PDF 로 내보내는 중 (Illustrator). 다 되면 Acrobat 으로 열린다." % (body.get("name"), len(files)))
    return 200, {"ok": True, "count": len(files)}


def act_pdf_open(body):
    """이미 있는 PDF 를 Acrobat 으로 연다."""
    out_dir, files = _sheet_paths(str(body.get("name") or ""), [body.get("file")])
    if not files:
        return 400, {"error": "시트를 못 찾았어요."}
    pdf = os.path.join(out_dir, files[0][:-3] + ".pdf")
    if not os.path.isfile(pdf):
        return 400, {"error": "아직 PDF 가 없어요."}
    open_pdf(pdf)
    return 200, {"ok": True}


def act_sheet_open(body):
    """PDF 칸의 '.ai 열기' · '폴더' — 시트를 Illustrator(2026)로 열거나, 그 주문의 03_output 을 Finder 로 연다."""
    what = str(body.get("what") or "")
    if what == "folder":
        folder = find_folder(str(body.get("name") or ""))
        out_dir = os.path.join(folder, "03_output") if folder else ""
        if not out_dir or not os.path.isdir(out_dir):
            return 400, {"error": "시트 폴더(03_output)가 없어요."}
        cmd = ["open", out_dir]
    elif what == "ai":
        out_dir, files = _sheet_paths(str(body.get("name") or ""), [body.get("file")])
        if not files:
            return 400, {"error": "시트를 못 찾았어요."}
        path = os.path.join(out_dir, files[0])
        cmd = ["open", "-a", ILLUSTRATOR_APP, path] if os.path.isdir(ILLUSTRATOR_APP) else ["open", path]
    else:
        return 400, {"error": "무엇을 열지 모르겠어요."}
    if DRY_LAUNCH_DIR:
        # 개발용 (--dry-launch) — 앱을 띄우지 않고 실행할 명령만 남긴다.
        os.makedirs(DRY_LAUNCH_DIR, exist_ok=True)
        with open(os.path.join(DRY_LAUNCH_DIR, "open_%d.json" % int(time.time() * 1000)), "w", encoding="utf-8") as f:
            json.dump({"open": cmd}, f, ensure_ascii=False, indent=1)
    else:
        subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return 200, {"ok": True}


PRINT_REPEAT_SEC = 10.0     # 같은 시트를 연달아 누르면 한 번만 보낸다 (용지 두 장이 나가지 않게)
PRINTER_CHECK_SEC = 30.0    # 프린터가 등록돼 있는지 다시 보는 간격 (시트 목록은 3초마다 읽는다)
_LAST_PRINT = {}            # 시트 경로 -> 보낸 시각
_PRINTER_SEEN = {"name": "", "ok": False, "at": 0.0}
_PRINT_LOCK = threading.Lock()


def _printer_ok(printer):
    now = time.time()
    with _PRINT_LOCK:
        if _PRINTER_SEEN["name"] == printer and now - _PRINTER_SEEN["at"] < PRINTER_CHECK_SEC:
            return _PRINTER_SEEN["ok"]
    ok = sheet_print.printer_ready(printer)
    with _PRINT_LOCK:
        _PRINTER_SEEN.update(name=printer, ok=ok, at=now)
    return ok


def print_info():
    """PDF 칸의 '인쇄' 버튼이 쓸 수 있는지 + 어떤 설정으로 나가는지 (sheet_print.py 가 손 인쇄 작업에서 읽어 둔 것)."""
    profile = sheet_print.load()
    if not profile:
        return {"ready": False, "reason": "인쇄 설정이 없어요 — Acrobat 으로 한 번 인쇄한 뒤 sheet_print.py --capture"}
    if not DRY_LAUNCH_DIR and not _printer_ok(profile["printer"]):
        return {"ready": False, "reason": "프린터(%s)를 못 찾았어요" % profile["printer"]}
    return {"ready": True, "printer": profile["printer"], "summary": sheet_print.summary_text(profile)}


def order_material(folder):
    """주문의 재질 (어떤 용지를 넣을지 알려 주는 용도 — 인쇄 설정은 재질과 상관없이 하나다).

    장마다 재질이 다른 주문은 "A 또는 B" (어느 시트가 어느 장인지는 파일 이름으로 알 수 없다 — 시트 머리말에 적혀 있다).
    매니페스트가 없거나 재질을 못 읽으면 빈 칸.
    """
    try:
        with open(os.path.join(folder, "_order.json"), "r", encoding="utf-8") as f:
            manifest = json.load(f)
        job = manifest.get("job") or {}
        if job.get("material"):
            return str(job["material"])
        mats = []
        for unit in intake.job_units(manifest):
            if unit.get("material") and unit["material"] not in mats:
                mats.append(str(unit["material"]))
    except (OSError, ValueError, AttributeError, TypeError, KeyError):
        return ""
    return " 또는 ".join(mats)


def act_print(body):
    """PDF 칸의 '인쇄' — 그 시트의 PDF 를 프린터로 바로 보낸다 (Acrobat 인쇄 창 없이, 손으로 고르던 설정 그대로)."""
    out_dir, files = _sheet_paths(str(body.get("name") or ""), [body.get("file")])
    if not files:
        return 400, {"error": "시트를 못 찾았어요."}
    folder = os.path.dirname(out_dir)
    state = [r["pdf"] for r in sheet_files(folder) if r["file"] == files[0]][0]
    if state == "":
        return 400, {"error": "아직 PDF 가 없어요 — 먼저 PDF 로 내보내세요."}
    if state == "stale":
        return 400, {"error": "PDF 가 낡았어요 (.ai 를 그 뒤에 다시 저장) — 다시 내보낸 뒤 인쇄하세요."}
    profile = sheet_print.load()
    info = print_info()
    if not profile or not info["ready"]:
        return 400, {"error": info.get("reason") or "인쇄 설정이 없어요."}
    pdf = os.path.join(out_dir, files[0][:-3] + ".pdf")
    now = time.time()
    with _PRINT_LOCK:
        if now - _LAST_PRINT.get(pdf, 0.0) < PRINT_REPEAT_SEC:
            return 400, {"error": "방금 보냈어요 — 같은 시트를 또 뽑으려면 잠깐 뒤에 다시 누르세요."}
        _LAST_PRINT[pdf] = now
    if DRY_LAUNCH_DIR:
        # 개발용 (--dry-launch) — 프린터로 보내지 않고 보낼 명령만 남긴다.
        os.makedirs(DRY_LAUNCH_DIR, exist_ok=True)
        with open(os.path.join(DRY_LAUNCH_DIR, "print_%d.json" % int(now * 1000)), "w", encoding="utf-8") as f:
            json.dump({"print": sheet_print.lp_command(profile, pdf, os.path.basename(pdf))}, f, ensure_ascii=False, indent=1)
        job = "dry-launch"
    else:
        try:
            job = sheet_print.send(profile, pdf)
        except ValueError as e:
            with _PRINT_LOCK:
                _LAST_PRINT.pop(pdf, None)
            return 400, {"error": str(e)}
    was = composed.board_marks(folder)["printed"]
    try:
        composed.note_print(folder, files[0], job)    # 묶음을 다 보냈으면 '인쇄함' 체크도 켠다
    except ValueError:
        pass          # 인쇄는 이미 나갔다 — 기록을 못 적은 것으로 실패라고 하지 않는다
    marks = composed.board_marks(folder)
    marked = bool(marks["printed"]) and not was
    if marked:
        show_marks(str(body.get("name") or ""), marks)
    STATE.emit("%s — %s 프린터로 보냄 (%s)%s." % (body.get("name"), files[0], info["summary"],
                                              " · 인쇄 체크 켬" if marked else ""))
    return 200, {"ok": True, "job": job, "summary": info["summary"], "marked": marked}


def act_composed_make(body):
    """'구성' 화면의 'Illustrator 에서 만들기' → (HTTP 코드, 응답). 값 검사는 composed.build_launch.

    Everstory_range.jsx 가 대화창 없이 미리보기에서 고른 그대로 만든다. 같은 요청을 COMPOSED_REPEAT_SEC 안에
    또 누르면 보내지 않는다 — Illustrator 가 뜨는 몇 초 동안 한 번 더 누르면 시트가 두 벌 생긴다.
    """
    try:
        launch, summary = composed.build_launch(PROJECTS_DIR, body)
    except ValueError as e:
        return 400, {"error": str(e)}
    key = json.dumps(launch, sort_keys=True)
    now = time.time()
    with _MAKE_LOCK:
        if _LAST_MAKE["key"] == key and now - _LAST_MAKE["at"] < COMPOSED_REPEAT_SEC:
            return 200, {"ok": True, "duplicate": True, "summary": summary}
        _LAST_MAKE["key"], _LAST_MAKE["at"] = key, now
    launch_illustrator(RANGE_JSX, launch)
    STATE.emit("%s — 구성 미리보기에서 Illustrator 로 넘김 (%s)."
               % (composed.nfc(str(body.get("folder") or "")), summary))
    return 200, {"ok": True, "duplicate": False, "summary": summary}


def act_script_make(body):
    """'구성' 화면에서 스크립트를 Ring·Christmas·Special Day 로 고르고 'Illustrator 에서 만들기' → (HTTP 코드, 응답).

    값 검사는 composed.build_script_launch. Composed 와 같은 이유로 같은 요청을 연달아 보내지 않는다.
    """
    want = body.get("script") if isinstance(body, dict) else None
    try:
        script, launch, extra, summary = composed.build_script_launch(
            PROJECTS_DIR, body, composed.ring_choices(RING_JSX),
            xmas=composed.xmas_choices(XMAS_JSX) if want == "xmas" else None,
            bday=composed.bday_choices(BDAY_JSX) if want == "bday" else None)
    except (ValueError, OSError) as e:
        return 400, {"error": str(e)}
    key = json.dumps([script, launch, extra], sort_keys=True)
    now = time.time()
    with _MAKE_LOCK:
        if _LAST_MAKE["key"] == key and now - _LAST_MAKE["at"] < COMPOSED_REPEAT_SEC:
            return 200, {"ok": True, "duplicate": True, "summary": summary}
        _LAST_MAKE["key"], _LAST_MAKE["at"] = key, now
    launch_illustrator(SCRIPT_JSX[script], launch, extra)
    STATE.emit("%s — 구성 화면에서 Illustrator 로 넘김 (%s)."
               % (composed.nfc(str(body.get("folder") or "")), summary))
    return 200, {"ok": True, "duplicate": False, "summary": summary}


def act_photoprint_make(body):
    """'사진 인화' 화면의 'Illustrator 에서 만들기' → (HTTP 코드, 응답). 값 검사는 photoprint.build_launch.

    Everstory_photoprint.jsx 가 받은 자리 그대로 그려 .ai + PDF 로 저장하고 닫는다 → PDF 가 생기면 Acrobat 으로 연다.
    같은 배치를 COMPOSED_REPEAT_SEC 안에 또 누르면 보내지 않는다 (저장 이름은 시각이라 그것만 빼고 비교한다).
    """
    try:
        launch, summary, (ai, pdf) = photoprint.build_launch(PHOTOPRINT_DIR, body)
    except ValueError as e:
        return 400, {"error": str(e)}
    key = json.dumps(["photoprint", dict(launch, out=None)], sort_keys=True)
    now = time.time()
    with _MAKE_LOCK:
        if _LAST_MAKE["key"] == key and now - _LAST_MAKE["at"] < COMPOSED_REPEAT_SEC:
            return 200, {"ok": True, "duplicate": True, "summary": summary}
        _LAST_MAKE["key"], _LAST_MAKE["at"] = key, now
    launch_illustrator(PHOTOPRINT_JSX, launch)
    if not DRY_LAUNCH_DIR:
        threading.Thread(target=watch_pdfs, args=([pdf], now - 1.0), daemon=True).start()
    STATE.emit("사진 인화 — Illustrator 로 넘김 (%s). PDF 가 생기면 Acrobat 으로 열린다: %s" % (summary, os.path.basename(pdf)))
    return 200, {"ok": True, "duplicate": False, "summary": summary, "pdf": os.path.basename(pdf)}


def act_photoprint_open(body):
    """'사진 인화' 화면 '최근 만든 것' 의 PDF 열기 · .ai 열기 · 폴더 → (HTTP 코드, 응답). 그 날짜 폴더에 실제로 있는 것만."""
    what = str(body.get("what") or "")
    path = photoprint.output_file(PHOTOPRINT_DIR, body.get("day"), body.get("base"), what)
    if not path:
        return 400, {"error": "파일을 못 찾았어요."}
    if what == "pdf":
        open_pdf(path)
        return 200, {"ok": True}
    if what == "ai" and os.path.isdir(ILLUSTRATOR_APP):
        cmd = ["open", "-a", ILLUSTRATOR_APP, path]
    else:
        cmd = ["open", path]
    if DRY_LAUNCH_DIR:
        os.makedirs(DRY_LAUNCH_DIR, exist_ok=True)
        with open(os.path.join(DRY_LAUNCH_DIR, "open_%d.json" % int(time.time() * 1000)), "w", encoding="utf-8") as f:
            json.dump({"open": cmd}, f, ensure_ascii=False, indent=1)
    else:
        subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return 200, {"ok": True}


def job_labels(names):
    """툴바 '주소 라벨' — 선택 주문으로 _labels.txt 를 만들고 라벨 스크립트를 연다.

    체크한 표 순서 = 라벨 인쇄 순서 = 시트 칸 순서. 시작 칸은 실물 시트가 곧
    상태이므로 지금처럼 다이얼로그에서 손 입력한다 (파일로 추적하지 않는다).
    """
    args = Args()
    out = os.path.join(args.projects_dir, "_labels.txt")
    ready = intake.write_labels(args.projects_dir, out, only=names)
    if not ready:
        STATE.note = "만들 라벨이 없음 — 아래 로그 확인"
        STATE.sticky = True
        return
    launch_illustrator(LABELS_JSX, {"labelsFile": out})
    STATE.emit("")
    STATE.emit("Illustrator 로 넘김 — '인쇄' 모드에 주소 파일이 채워져 있다.")
    STATE.emit("시작 칸은 실물 시트에 남은 첫 칸 번호를 보고 입력.")
    STATE.note = "라벨 %d건 — Illustrator 에서 인쇄" % ready


def job_fetch(names):
    args = Args()
    targets = [o for o in STATE.orders if (o.get("name") or "") in names]
    if not targets:
        STATE.emit("받을 주문이 없습니다.")
        STATE.note = "받을 주문 없음"
        return
    for o in targets:
        STATE.emit("")
        STATE.emit("──── %s ────" % (o.get("name") or "?"))
        intake.process_order(o, args, args.projects_dir)
    STATE.emit("")
    STATE.emit("완료.")
    with STATE.lock:
        STATE.fresh = [n for n in STATE.fresh if n not in names]     # 받은 주문은 '새 주문' 줄에서 뺀다
    archived = intake.archived_orders(args.projects_dir)
    STATE.archived = archived
    STATE.rows = build_rows(STATE.orders, archived)
    STATE.progress_at = time.time()
    STATE.note = summary_note(STATE.rows)


PAGE = """<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<title>Everstory 주문 보드</title>
<style>
  :root { color-scheme: light dark; --bg:#fff; --fg:#1a1a1a; --mut:#6b6b6b;
          --line:#e2e2e2; --new:#b34700; --newbg:#fff5ec; --done:#2b7a4b; --lost:#8a8a8a;
          --btn:#1a1a1a; --btnfg:#fff; }
  @media (prefers-color-scheme: dark) {
    :root { --bg:#161616; --fg:#ececec; --mut:#9a9a9a; --line:#2e2e2e;
            --new:#ff9d5c; --newbg:#2a1d12; --done:#6fd39a; --lost:#7a7a7a;
            --btn:#ececec; --btnfg:#161616; } }
  * { box-sizing:border-box; }
  body { margin:0; font:15px/1.5 -apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif;
         background:var(--bg); color:var(--fg); }
  header { padding:20px 24px 12px; }
  h1 { margin:0 0 4px; font-size:19px; font-weight:650; letter-spacing:-.01em; }
  #note { color:var(--mut); font-size:13px; }
  .bar { display:flex; gap:8px; flex-wrap:wrap; padding:8px 24px 16px; align-items:center; }
  button { font:inherit; font-size:13.5px; padding:7px 14px; border-radius:8px;
           border:1px solid var(--line); background:transparent; color:var(--fg); cursor:pointer; }
  button.primary { background:var(--btn); color:var(--btnfg); border-color:var(--btn); }
  button:disabled { opacity:.4; cursor:default; }
  .wrap { padding:0 24px; overflow-x:auto; }
  table { border-collapse:collapse; width:100%; min-width:640px; }
  th { text-align:left; font-size:12px; font-weight:600; color:var(--mut);
       padding:6px 10px; border-bottom:1px solid var(--line); white-space:nowrap; }
  td { padding:9px 10px; border-bottom:1px solid var(--line); font-size:14px; }
  tr.new td { background:var(--newbg); }
  tr.new .state { color:var(--new); font-weight:600; }
  tr.done .state { color:var(--done); }
  tr.lost .state { color:var(--lost); }
  tr.retry td { background:var(--newbg); }
  tr.retry .state { color:var(--new); font-weight:600; }
  tr.closed td { color:var(--mut); }
  td.ship { white-space:nowrap; font-size:13px; }
  td.ship.shipped { color:var(--done); }
  td.ship.partial { color:var(--new); }
  td.post { white-space:nowrap; }
  button.chk { padding:2px 8px; font-size:12px; border-radius:7px; color:var(--mut); }
  button.chk.on { color:var(--done); border-color:var(--done); font-weight:600; }
  button.chk.next { color:var(--new); border-color:var(--new); font-weight:600; }
  tr.fold td { text-align:center; padding:6px 10px; }
  tr.pdf td { background:var(--newbg); padding:10px 14px; }
  .pdfbox { max-height:230px; overflow:auto; margin:6px 0 8px; }
  .pdfbox label { display:flex; gap:8px; align-items:center; font-size:13px; padding:2px 0; font-variant-numeric:tabular-nums; }
  .pdfbox .f { flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .pdfbox .t { color:var(--mut); }
  .pdfbox .ok { color:var(--done); }
  .pdfbox .stale { color:var(--new); font-weight:600; }
  .pdfbox .ask { color:var(--new); font-weight:600; }
  .pdfbar { display:flex; gap:8px; align-items:center; font-size:12.5px; color:var(--mut); }
  #fresh { margin:0 24px 12px; padding:9px 14px; border-radius:10px; background:var(--newbg); color:var(--new);
           font-size:13.5px; font-weight:600; display:flex; gap:10px; align-items:center; }
  #fresh[hidden] { display:none; }
  #fresh span { flex:1; }
  #msg { color:var(--new); font-size:13px; font-weight:600; }
  td.num { text-align:right; font-variant-numeric:tabular-nums; }
  /* 진행 칸 — ok 끝남 / wait 다음에 손볼 것 / none 셀 것 없음 */
  td.prog { text-align:right; font-variant-numeric:tabular-nums; font-size:13.5px; }
  td.prog.ok { color:var(--done); }
  td.prog.wait { color:var(--new); font-weight:650; }
  td.prog.none { color:var(--lost); }
  .folder { color:var(--mut); font-size:12.5px; }
  td.act { white-space:nowrap; }
  button.mini { padding:3px 10px; font-size:12px; border-radius:7px; }
  #log { margin:16px 24px 24px; padding:12px 14px; border-radius:10px; background:#141414;
         color:#d6d6d6; font:12.5px/1.55 Menlo,monospace; height:260px; overflow:auto;
         white-space:pre-wrap; }
  .spin { display:inline-block; width:11px; height:11px; margin-left:8px; border-radius:50%;
          border:2px solid var(--mut); border-top-color:transparent; animation:s .7s linear infinite;
          vertical-align:-1px; }
  @keyframes s { to { transform:rotate(360deg); } }
</style></head><body>
<header>
  <h1>Everstory 주문 보드</h1>
  <div id="note">불러오는 중…<span class="spin"></span></div>
</header>
<div id="fresh" hidden><span id="freshText"></span>
  <button class="mini" id="bFresh" title="이 줄을 지운다 (사진은 '받기' 로 따로 받는다)">확인</button></div>
<div class="bar">
  <button class="primary" id="bAll">안 받은 주문 전부 받기</button>
  <button id="bSel">선택한 주문 받기</button>
  <button id="bLbl" title="선택한 주문의 배송지로 _labels.txt 를 만들고 Everstory_address_labels.jsx 를 연다. 라벨 칸 순서 = 표에 보이는 순서">주소 라벨</button>
  <button id="bRef">새로고침</button>
  <button id="bOpen">폴더 열기</button>
  <button id="bCmp" title="누끼 페어로 Composed 시트를 미리 보고 Everstory_range.jsx 로 만든다 (주문 폴더는 화면에서 고른다)">구성 미리보기</button>
  <button id="bPhoto" title="누끼 없는 사각 사진을 Letter·A4 에 놓는다 — 사진 찾기·끌어다 놓기 · 크기 · 자동 배치 · 끌어서 옮기기 → Everstory_photoprint.jsx 가 .ai + PDF 로">사진 인화</button>
  <span id="msg"></span>
</div>
<div class="wrap"><table>
  <thead><tr><th></th><th>주문</th><th>고객</th><th>날짜</th><th>사진</th><th>상태</th>
    <th title="02_cutout 의 _clean.psd + _sil.png 페어 / 01_original 사진">누끼</th>
    <th title="03_output 의 .ai 시트 수">시트</th>
    <th title="인쇄함 · 컷함 — 눌러서 표시한다 (주문 폴더의 _board.json 에 적힌다). 시트가 있어야 누를 수 있다">인쇄·컷</th>
    <th title="Shopify 의 발송 상태 (읽기만). 발송이 끝난 주문은 아래로 접힌다">발송</th>
    <th title="누끼 = 안 된 사진을 Photoshop 으로 · 합치기 = 누끼(_clean.psd)를 Photoshop 으로 열어 패널의 '일러스트 합치기' 로 · 시트 =Everstory_mixed.jsx 를 폴더까지 골라서 Illustrator 로 · 구성 = Composed 미리보기 후 Everstory_range.jsx 로">작업</th>
    <th>폴더</th></tr></thead>
  <tbody id="rows"></tbody>
</table></div>
<div id="log"></div>
<script>
const T = new URLSearchParams(location.search).get("t");
let since = 0, busy = false;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

async function api(path, body, extra) {
  const qs = new URLSearchParams({t: T});
  if (extra) for (const k in extra) qs.set(k, extra[k]);
  const r = await fetch(path + "?" + qs.toString(), {
    method: body ? "POST" : "GET",
    headers: body ? {"Content-Type":"application/json"} : {},
    body: body ? JSON.stringify(body) : undefined });
  return r.json();
}
function checked() {
  return [...document.querySelectorAll("#rows input:checked:not([data-pdffile])")].map(c => c.value);
}
// 발송이 끝났거나 취소된 주문은 접는다 (S7) — 맨 아래 한 줄을 누르면 펼친다.
const closed = r => r.shipKind === "shipped" || r.shipKind === "cancelled";
let showClosed = false, drawn = "";
const COLS = 12;
function say(text) {
  // 앱 창(WKWebView)은 alert 를 못 띄운다 — 버튼 줄 옆에 적고 잠깐 뒤 지운다.
  $("#msg").textContent = text;
  clearTimeout(say.t);
  say.t = setTimeout(() => { $("#msg").textContent = ""; }, 5000);
}
const when = iso => iso ? iso.slice(5, 16).replace("T", " ") : "";
function chk(r, mark, label, next) {
  const at = r[mark];
  return `<button class="chk${at ? " on" : (next ? " next" : "")}" data-mark="${mark}" data-name="${esc(r.name)}" data-on="${at ? 0 : 1}"
    ${r.sheets ? "" : "disabled"} title="${at ? label + "함 " + esc(when(at)) + " — 다시 누르면 지운다" : label + "했으면 누른다"}">${at ? "✓ " : ""}${label}</button>`;
}
function render(rows) {
  // 달라진 것이 없으면 다시 그리지 않는다 — 0.6초마다 표를 갈아 끼우면 누르는 순간 버튼이 바뀌어 클릭이 빠지고 글자 선택이 풀린다.
  const sig = JSON.stringify([rows, showClosed, PDF.name, PDF.files, [...PDF.sel], PDF.busy, PDF.ask, PDF.print, PDF.material]);
  if (sig === drawn) return;
  drawn = sig;
  const keep = new Set(checked());
  const hidden = rows.filter(closed).length;
  const shown = showClosed ? rows : rows.filter(r => !closed(r));
  $("#rows").innerHTML = shown.map(r => `<tr class="${r.kind}${closed(r) ? " closed" : ""}">
    <td><input type="checkbox" value="${esc(r.name)}" ${keep.has(r.name)?"checked":""}></td>
    <td>${esc(r.name)}</td><td>${esc(r.customer)}</td><td>${r.date}</td>
    <td class="num">${r.photos}</td><td class="state">${r.state}</td>
    <td class="prog ${r.cutKind}">${r.cutText}</td>
    <td class="prog ${r.sheetKind}">${r.sheetText}</td>
    <td class="post">${r.folderPath ? chk(r, "printed", "인쇄", r.postKind === "print") + " " + chk(r, "cut", "컷", r.postKind === "cut") : ""}</td>
    <td class="ship ${r.shipKind || ""}">${esc(r.ship || "")}</td>
    <td class="act">${r.folderPath ? `
      <button class="mini" data-act="photoshop" data-name="${esc(r.name)}">누끼</button>
      <button class="mini" data-act="combine" data-name="${esc(r.name)}" ${r.pairs ? "" : "disabled"}
        title="누끼(_clean.psd)를 Photoshop 으로 연다 — 얼굴 탭에서 패널의 '일러스트 합치기' 를 누르면 01_original 에 새 원본">합치기</button>
      <button class="mini" data-act="sheet" data-name="${esc(r.name)}">시트</button>
      <button class="mini" data-act="composed" data-folder="${esc(r.folder)}" ${r.pairs ? "" : "disabled"}
        title="Composed 미리보기 — 누끼 페어가 있어야 한다">구성</button>
      <button class="mini" data-pdf="${esc(r.name)}" ${r.sheets ? "" : "disabled"}
        title="다듬고 저장한 시트(.ai)를 골라 인쇄용 PDF 로 — 칼선 레이어만 끄고 같은 폴더에 저장, 끝나면 Acrobat 으로 연다">PDF</button>` : ""}</td>
    <td class="folder">${esc(r.folder)}</td></tr>` + (PDF.name === r.name ? pdfRow() : "")).join("") +
    (hidden ? `<tr class="fold"><td colspan="${COLS}"><button class="mini" data-fold="1">${showClosed
      ? "발송 끝난 주문 접기" : "발송 끝난 주문 " + hidden + "건 보기"}</button></td></tr>` : "");
}
let lastRows = [];
// 인쇄용 PDF — 행의 PDF 버튼을 누르면 그 주문의 시트 목록이 행 아래에 펼쳐진다 (최근 것부터).
// print = 서버가 알려 주는 인쇄 설정 ({ready, printer, summary} | {ready:false, reason}) · ask = '용지 넣었나요' 를 묻는 중인 시트.
const PDF = {name: "", files: null, sel: new Set(), busy: false, timer: 0, before: {}, busyAt: 0, print: null, material: "", ask: ""};
const PDF_WAIT_MS = 600000;      // 서버가 기다리는 시간과 같다
const stampOf = f => (f.match(/^\d{8}_\d{6}/) || [""])[0];
function printBit(f) {
  // 인쇄 = Acrobat 인쇄 창 없이 바로 (손으로 고르던 설정 그대로). 용지가 아까우니 한 번 더 묻는다.
  const p = PDF.print;
  if (!p) return "";
  if (!p.ready) return ` <button class="mini" disabled title="${esc(p.reason || "")}">인쇄</button>`;
  if (PDF.ask === f.file) return ` <span class="ask">${PDF.material ? `<b>${esc(PDF.material)}</b> 용지를` : "용지를"} 넣었나요?</span>
    <button class="mini" data-pdfprintgo="${esc(f.file)}">프린터로 보내기</button> <button class="mini" data-pdfprintno="1">취소</button>`;
  return ` <button class="mini" data-pdfprint="${esc(f.file)}" title="Acrobat 없이 바로 인쇄 — ${esc(p.printer)} · ${esc(p.summary)}">${f.printAt ? "다시 인쇄" : "인쇄"}</button>` +
    (f.printAt ? ` <span class="t">보냄 ${esc(f.printAt)}</span>` : "");
}
function pdfRow() {
  const fs = PDF.files;
  const body = !fs ? "시트 목록을 읽는 중…" : (!fs.length ? "03_output 에 .ai 시트가 없어요." :
    fs.map(f => `<label><input type="checkbox" data-pdffile="${esc(f.file)}" ${PDF.sel.has(f.file) ? "checked" : ""}>
      <span class="f">${esc(f.file)}</span><span class="t">${esc(f.at)}</span>
      <button class="mini" data-aiopen="${esc(f.file)}" title="이 시트를 Illustrator 로 연다">.ai 열기</button>
      ${f.pdf === "ok" ? `<span class="ok">PDF ${esc(f.pdfAt)}</span> <button class="mini" data-pdfopen="${esc(f.file)}" title="이 PDF 를 Acrobat 으로 연다">PDF 열기</button>` + printBit(f)
        : (f.pdf === "stale" ? `<span class="stale" title=".ai 를 PDF 뒤에 다시 저장했어요 — 다시 내보내세요">PDF 낡음 ${esc(f.pdfAt)}</span>` : `<span class="t">PDF 없음</span>`)}</label>`).join(""));
  return `<tr class="pdf"><td colspan="${COLS}"><b>인쇄용 PDF</b> — Illustrator 에서 다듬고 <b>저장한</b> 시트를 고르세요 (칼선 레이어만 끄고 같은 폴더에 저장).
    <div class="pdfbox">${body}</div>
    <div class="pdfbar"><button class="mini" data-pdfgo="1" ${PDF.sel.size && !PDF.busy ? "" : "disabled"}>고른 ${PDF.sel.size}개 PDF 로 내보내기</button>
      <button class="mini" data-sheetfolder="1" title="이 주문의 03_output 폴더를 Finder 로 연다">폴더</button>
      <button class="mini" data-pdf="${esc(PDF.name)}">닫기</button>
      <span>${PDF.busy ? "Illustrator 가 저장하는 중 — 다 되면 Acrobat 으로 열려요."
        : (PDF.print && PDF.print.ready ? "인쇄 설정: " + esc(PDF.print.summary) : "")}</span></div></td></tr>`;
}
async function pdfLoad(first) {
  const name = PDF.name;
  if (!name) return;
  const r = await api("/api/sheets", null, {name});
  if (PDF.name !== name) return;
  PDF.files = r.files || [];
  PDF.print = r.print || null;
  PDF.material = r.material || "";
  if (first && PDF.files.length) {
    // 처음에는 가장 최근에 만든 시트 묶음(같은 시각 머리말 — sheet01·sheet02 …)을 골라 둔다.
    const top = stampOf(PDF.files[0].file);
    PDF.sel = new Set(PDF.files.filter((f, i) => top ? stampOf(f.file) === top : i === 0).map(f => f.file));
  }
  const have = new Set(PDF.files.map(f => f.file));
  PDF.sel = new Set([...PDF.sel].filter(f => have.has(f)));
  // 내보내는 중이던 것이 다 새로 적혔으면 끝 (못 만든 것이 있으면 기다리는 시간이 지난 뒤 풀린다 — Illustrator 창이 이유를 알린다).
  if (PDF.busy && (Date.now() - PDF.busyAt > PDF_WAIT_MS ||
      PDF.files.filter(f => f.file in PDF.before).every(f => f.pdfMtime > PDF.before[f.file]))) PDF.busy = false;
  render(lastRows);
}
function pdfToggle(name) {
  clearInterval(PDF.timer);
  if (PDF.name === name) { PDF.name = ""; PDF.files = null; PDF.sel = new Set(); PDF.busy = false; PDF.ask = ""; render(lastRows); return; }
  Object.assign(PDF, {name, files: null, sel: new Set(), busy: false, ask: "", print: null, material: ""});
  render(lastRows);
  pdfLoad(true);
  PDF.timer = setInterval(() => pdfLoad(false), 3000);     // 저장이 끝나면 'PDF 있음' 으로 바뀐다
}
// 표는 폴링마다 다시 그려져 버튼 요소가 바뀐다 — tbody 위임이라 핸들러는 한 번이면 된다.
let leaving = false;
addEventListener("pageshow", e => { if (e.persisted) leaving = false; });   // 브라우저 뒤로 가기로 돌아온 경우
function openComposed(folder) {
  // 앱 창(WKWebView)은 진행 중인 이동이 새 이동에 취소되면(-999) 보드를 오류 화면으로 바꾼다 — 두 번 눌러도 한 번만.
  if (leaving) return;
  leaving = true;
  const q = new URLSearchParams({t: T});
  if (folder) q.set("folder", folder);
  location.href = "/composed?" + q.toString();   // 같은 창에서 연다 (앱 창은 새 창·alert 를 못 띄운다)
}
$("#rows").onclick = async e => {
  if (e.target.closest("button[data-fold]")) { showClosed = !showClosed; render(lastRows); return; }
  const pf = e.target.closest("input[data-pdffile]");
  if (pf) { if (pf.checked) PDF.sel.add(pf.dataset.pdffile); else PDF.sel.delete(pf.dataset.pdffile); render(lastRows); return; }
  const pb = e.target.closest("button[data-pdf]");
  if (pb) { pdfToggle(pb.dataset.pdf); return; }
  const po = e.target.closest("button[data-pdfopen]");
  if (po) { const r = await api("/api/pdfopen", {name: PDF.name, file: po.dataset.pdfopen}); if (r.error) say(r.error); return; }
  const ao = e.target.closest("button[data-aiopen]");
  if (ao) { e.preventDefault(); const r = await api("/api/sheetopen", {name: PDF.name, what: "ai", file: ao.dataset.aiopen}); if (r.error) say(r.error); return; }
  if (e.target.closest("button[data-sheetfolder]")) { const r = await api("/api/sheetopen", {name: PDF.name, what: "folder"}); if (r.error) say(r.error); return; }
  const pp = e.target.closest("button[data-pdfprint]");
  if (pp) { e.preventDefault(); PDF.ask = pp.dataset.pdfprint; render(lastRows); return; }
  if (e.target.closest("button[data-pdfprintno]")) { e.preventDefault(); PDF.ask = ""; render(lastRows); return; }
  const pg = e.target.closest("button[data-pdfprintgo]");
  if (pg) {
    e.preventDefault();
    PDF.ask = "";
    render(lastRows);
    const r = await api("/api/print", {name: PDF.name, file: pg.dataset.pdfprintgo});
    say(r.error || "프린터로 보냈어요 — " + (r.summary || "") + (r.marked ? " · 인쇄 체크를 켰어요" : ""));
    pdfLoad(false);
    if (r.marked) poll();
    return;
  }
  if (e.target.closest("button[data-pdfgo]")) {
    const r = await api("/api/pdf", {name: PDF.name, files: [...PDF.sel]});
    if (r.error) { say(r.error); return; }
    PDF.before = {};
    (PDF.files || []).filter(f => PDF.sel.has(f.file)).forEach(f => { PDF.before[f.file] = f.pdfMtime || 0; });
    PDF.busy = true;
    PDF.busyAt = Date.now();
    render(lastRows);
    return;
  }
  const m = e.target.closest("button[data-mark]");
  if (m) {
    const r = await api("/api/mark", {name: m.dataset.name, mark: m.dataset.mark, on: m.dataset.on === "1"});
    if (r.error) say(r.error);
    poll();
    return;
  }
  const b = e.target.closest("button[data-act]");
  if (!b) return;
  if (b.dataset.act === "composed") openComposed(b.dataset.folder);
  else api("/api/" + b.dataset.act, {name: b.dataset.name});
};
function setBusy(b) {
  busy = b;
  for (const id of ["bAll","bSel","bLbl","bRef"]) $("#"+id).disabled = b;
}
async function poll() {
  const s = await api("/api/state", null, {since: since});
  if (s.rows) { lastRows = s.rows; render(s.rows); }
  $("#note").innerHTML = s.note + (s.checkedAt ? " · 주문 확인 " + s.checkedAt : "") + (s.busy ? '<span class="spin"></span>' : "");
  const fresh = s.fresh || [];
  $("#fresh").hidden = !fresh.length;
  $("#freshText").textContent = fresh.length ? "새 주문 " + fresh.length + "건: " + fresh.join(", ") + " — 사진은 '받기' 로 받으세요." : "";
  if (s.log && s.log.length) {
    const el = $("#log");
    const stick = el.scrollTop + el.clientHeight >= el.scrollHeight - 30;
    el.textContent += s.log.join("\\n") + "\\n";
    if (stick) el.scrollTop = el.scrollHeight;
    since = s.logLen;
  }
  setBusy(s.busy);
}
$("#bRef").onclick = () => api("/api/refresh", {});
$("#bAll").onclick = () => api("/api/fetch", {all:true});
$("#bSel").onclick = () => {
  const n = checked();
  if (!n.length) { say("표에서 주문을 먼저 선택하세요."); return; }
  api("/api/fetch", {names:n});
};
$("#bLbl").onclick = () => {
  const n = checked();
  if (!n.length) { say("표에서 주문을 먼저 선택하세요. (라벨 칸 순서 = 표 순서)"); return; }
  api("/api/labels", {names:n});
};
$("#bOpen").onclick = () => api("/api/open", {names:checked()});
$("#bCmp").onclick = () => openComposed("");
$("#bPhoto").onclick = () => {          // '사진 인화' — 구성 화면과 같은 이유로 같은 창에서 한 번만
  if (leaving) return;
  leaving = true;
  location.href = "/photoprint?" + new URLSearchParams({t: T}).toString();
};
$("#bFresh").onclick = async () => { await api("/api/seen", {}); poll(); };
setInterval(poll, 600); poll();
</script></body></html>
"""


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass  # 서버 액세스 로그는 터미널을 어지럽히기만 한다

    def _query(self):
        from urllib.parse import parse_qs, urlsplit
        return parse_qs(urlsplit(self.path).query)

    def _auth(self):
        got = self._query().get("t") or []
        return bool(got) and secrets.compare_digest(got[0], TOKEN)

    def _q1(self, key):
        got = self._query().get(key) or [""]
        return got[0]

    def _send(self, code, body, ctype="application/json; charset=utf-8", cache=None):
        raw = body.encode("utf-8") if isinstance(body, str) else body
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(raw)))
        # 썸네일만 캐시한다 — URL 에 파일 지문(v=)이 붙어 있어 파일이 바뀌면 주소가 바뀐다.
        self.send_header("Cache-Control", cache or "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def _json(self, code, obj):
        self._send(code, json.dumps(obj, ensure_ascii=False))

    def _composed_get(self, route):
        """'구성' 화면 (Composed 미리보기). 응답을 보냈으면 True — 토큰 확인은 부르는 쪽이 한다."""
        if route == "/composed":
            try:
                self._send(200, composed.page_html(), "text/html; charset=utf-8")
            except OSError as e:
                self._send(500, "화면 파일을 못 읽었습니다: %s" % e, "text/plain; charset=utf-8")
            return True
        if route == "/composed/engine.js":
            try:
                self._send(200, composed.engine_js(RANGE_JSX), "text/javascript; charset=utf-8")
            except OSError as e:
                self._send(500, "/* Everstory_range.jsx 를 못 읽었습니다: %s */" % e,
                           "text/javascript; charset=utf-8")
            return True
        if route == "/api/composed/folders":
            self._json(200, {"folders": composed.list_folders(PROJECTS_DIR)})
            return True
        if route == "/api/composed/pairs":
            try:
                self._json(200, composed.pairs_payload(PROJECTS_DIR, self._q1("folder")))
            except LookupError as e:
                self._json(404, {"error": str(e)})
            return True
        if route in ("/api/composed/thumb", "/api/composed/sil", "/api/composed/orig"):
            folder = composed.resolve_folder(PROJECTS_DIR, self._q1("folder"))
            if route.endswith("orig"):       # 받은 원본 사진 (01_original) 썸네일 — 구성 화면 '이 장의 주문 사진'
                path = composed.orig_file(folder, self._q1("file"))
            else:
                path = composed.pair_file(folder, self._q1("base"), "psd" if route.endswith("thumb") else "sil")
            if path and not route.endswith("sil"):
                path = composed.thumbnail(path)
            data = None
            if path:
                try:
                    with open(path, "rb") as f:
                        data = f.read()
                except OSError:
                    data = None
            if data is None:
                self._json(404, {"error": "사진을 못 찾았어요"})
            else:
                self._send(200, data, "image/png", cache="private, max-age=86400")
            return True
        if route == "/api/composed/ring":
            try:
                self._json(200, composed.ring_choices(RING_JSX))
            except OSError as e:
                self._json(500, {"error": "Everstory_ring.jsx 를 못 읽었습니다: %s" % e})
            return True
        if route == "/api/composed/xmas":
            try:
                self._json(200, composed.xmas_choices(XMAS_JSX))
            except OSError as e:
                self._json(500, {"error": "Everstory_xmas.jsx 를 못 읽었습니다: %s" % e})
            return True
        if route == "/api/composed/bday":
            try:
                self._json(200, composed.bday_choices(BDAY_JSX))
            except OSError as e:
                self._json(500, {"error": "Everstory_birthday.jsx 를 못 읽었습니다: %s" % e})
            return True
        if route == "/api/composed/font":
            # Christmas 이름 서체 미리보기 — Adobe Fonts 라 브라우저가 못 보는 파일을 넘긴다 (composed.font_file)
            path = composed.font_file(self._q1("ps"))
            data = None
            if path:
                try:
                    with open(path, "rb") as f:
                        data = f.read()
                except OSError:
                    data = None
            if data is None:
                self._json(404, {"error": "서체를 못 찾았어요"})
            else:
                ctype = "font/otf" if path.lower().endswith(".otf") else "font/ttf"
                self._send(200, data, ctype, cache="private, max-age=86400")
            return True
        if route == "/api/composed/xmasart":
            # Christmas MERRY 미리보기 그림 (templates/art_preview/xmas_merry_v1 — FRAME · HAT 만)
            # · 장면 11 (xmas_scene_v1 — SCENE_TEXT · SCENE_FRONT) · 하트 체크 원단 (composed.xmas_art_file 이 이름을 거른다)
            path = composed.xmas_art_file(self._q1("name"))
            data = None
            if path:
                try:
                    with open(path, "rb") as f:
                        data = f.read()
                except OSError:
                    data = None
            if data is None:
                self._json(404, {"error": "그림을 못 찾았어요"})
            else:
                self._send(200, data, "image/png", cache="private, max-age=86400")
            return True
        if route == "/api/composed/art":
            # 이름 글자·데코 미리보기 그림 (templates/art_preview) — URL 에 파일 시각(v=)이 붙는다.
            path = composed.art_file(self._q1("lib"), self._q1("name"))
            data = None
            if path:
                try:
                    with open(path, "rb") as f:
                        data = f.read()
                except OSError:
                    data = None
            if data is None:
                self._json(404, {"error": "그림을 못 찾았어요"})
            else:
                self._send(200, data, "image/png", cache="private, max-age=86400")
            return True
        return False

    def _photoprint_get(self, route):
        """'사진 인화' 화면. 응답을 보냈으면 True — 토큰 확인은 부르는 쪽이 한다."""
        if route == "/photoprint":
            try:
                self._send(200, photoprint.page_html(), "text/html; charset=utf-8")
            except OSError as e:
                self._send(500, "화면 파일을 못 읽었습니다: %s" % e, "text/plain; charset=utf-8")
            return True
        if route == "/photoprint/engine.js":
            try:
                self._send(200, photoprint.engine_js(composed, PHOTOPRINT_JSX), "text/javascript; charset=utf-8")
            except OSError as e:
                self._send(500, "/* Everstory_photoprint.jsx 를 못 읽었습니다: %s */" % e, "text/javascript; charset=utf-8")
            return True
        if route == "/api/photoprint/thumb":
            # 고른 사진의 JPG 썸네일 (EXIF 회전 그대로) — URL 에 파일 지문(v=)이 붙는다.
            path = photoprint.thumbnail(self._q1("path"))
            data = None
            if path:
                try:
                    with open(path, "rb") as f:
                        data = f.read()
                except OSError:
                    data = None
            if data is None:
                self._json(404, {"error": "사진을 못 읽었어요"})
            else:
                self._send(200, data, "image/jpeg", cache="private, max-age=86400")
            return True
        if route == "/api/photoprint/outputs":
            self._json(200, {"outputs": photoprint.list_outputs(PHOTOPRINT_DIR)})
            return True
        return False

    def do_GET(self):
        route = self.path.split("?", 1)[0]
        if route == "/":
            if not self._auth():
                return self._send(403, "잘못된 접근입니다.", "text/plain; charset=utf-8")
            return self._send(200, PAGE, "text/html; charset=utf-8")
        if route == "/composed" or route.startswith("/composed/") or route.startswith("/api/composed/"):
            if not self._auth():
                return self._send(403, "잘못된 접근입니다.", "text/plain; charset=utf-8")
            if not self._composed_get(route):
                self._json(404, {"error": "not found"})
            return None
        if route == "/photoprint" or route.startswith("/photoprint/") or route.startswith("/api/photoprint/"):
            if not self._auth():
                return self._send(403, "잘못된 접근입니다.", "text/plain; charset=utf-8")
            if not self._photoprint_get(route):
                self._json(404, {"error": "not found"})
            return None
        if route == "/api/sheets":
            if not self._auth():
                return self._send(403, json.dumps({"error": "forbidden"}))
            folder = find_folder(self._q1("name"))
            return self._json(200, {"files": sheet_files(folder) if folder else [], "print": print_info(),
                                    "material": order_material(folder) if folder else ""})
        if route == "/api/state":
            if not self._auth():
                return self._send(403, json.dumps({"error": "forbidden"}))
            try:
                since = int((self._query().get("since") or ["0"])[0])
            except ValueError:
                since = 0
            STATE.refresh_progress()
            return self._send(200, json.dumps(STATE.snapshot(since), ensure_ascii=False))
        self._send(404, json.dumps({"error": "not found"}))

    def do_POST(self):
        route = self.path.split("?", 1)[0]
        if not self._auth():
            return self._send(403, json.dumps({"error": "forbidden"}))
        length = int(self.headers.get("Content-Length") or 0)
        if route == "/api/photoprint/upload":
            # 끌어다 놓은 사진 — 몸통이 JSON 이 아니라 파일 내용이다 (이름은 ?name=).
            return self._json(*photoprint.act_upload(PHOTOPRINT_DIR, self._q1("name"), self.rfile, length))
        try:
            body = json.loads(self.rfile.read(length) or b"{}")
        except ValueError:
            body = {}
        if route == "/api/refresh":
            run_job(job_refresh, "주문 목록 불러오는 중…")
        elif route == "/api/fetch":
            if body.get("all"):
                names = [r["name"] for r in STATE.rows if r["kind"] in ("new", "retry")]
            else:
                names = list(body.get("names") or [])
            run_job(lambda: job_fetch(set(names)), "%d건 받는 중…" % len(names))
        elif route == "/api/open":
            names = set(body.get("names") or [])
            targets = [r["folderPath"] for r in STATE.rows
                       if r["name"] in names and r["folderPath"]]
            if not targets:
                targets = [Args().projects_dir]
            for t in targets[:5]:
                os.system("open '%s'" % t.replace("'", "'\\''"))
        elif route == "/api/photoshop":
            act_photoshop(str(body.get("name") or ""))
        elif route == "/api/combine":
            act_combine(str(body.get("name") or ""))
        elif route == "/api/sheet":
            act_sheet(str(body.get("name") or ""))
        elif route == "/api/mark":
            return self._json(*act_mark(str(body.get("name") or ""), str(body.get("mark") or ""), body.get("on")))
        elif route == "/api/pdf":
            return self._json(*act_pdf(body))
        elif route == "/api/pdfopen":
            return self._json(*act_pdf_open(body))
        elif route == "/api/print":
            return self._json(*act_print(body))
        elif route == "/api/sheetopen":
            return self._json(*act_sheet_open(body))
        elif route == "/api/seen":
            with STATE.lock:
                STATE.fresh = []
        elif route == "/api/labels":
            names = [str(n) for n in (body.get("names") or [])]
            if names:
                run_job(lambda: job_labels(names), "라벨 %d건 만드는 중…" % len(names))
        elif route == "/api/composed/make":
            return self._json(*act_composed_make(body))
        elif route == "/api/composed/board":
            try:
                return self._json(200, {"ok": True, "board": composed.save_board(PROJECTS_DIR, body)})
            except ValueError as e:
                return self._json(400, {"error": str(e)})
        elif route == "/api/composed/script":
            return self._json(*act_script_make(body))
        elif route == "/api/photoprint/choose":
            return self._json(*photoprint.act_choose(PHOTOPRINT_DIR))
        elif route == "/api/photoprint/info":
            return self._json(*photoprint.act_info(body))
        elif route == "/api/photoprint/make":
            return self._json(*act_photoprint_make(body))
        elif route == "/api/photoprint/open":
            return self._json(*act_photoprint_open(body))
        else:
            return self._send(404, json.dumps({"error": "not found"}))
        self._send(200, json.dumps({"ok": True}))


def free_port():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p


def main(argv=None):
    import argparse
    ap = argparse.ArgumentParser(description="Everstory 주문 보드 (브라우저). 옵션 없이 쓰는 게 기본이다.")
    ap.add_argument("--port", type=int, default=0, help="고정 포트 (기본: 빈 포트 아무거나)")
    ap.add_argument("--token", default="", help="고정 토큰 — 개발용 (기본: 실행마다 임의)")
    ap.add_argument("--projects", default="", help="주문 폴더 위치 — 개발·테스트용 (기본: 포토샵누끼/projects)")
    ap.add_argument("--no-browser", action="store_true", help="브라우저를 열지 않는다")
    ap.add_argument("--no-refresh", action="store_true", help="시작할 때 Shopify 주문을 불러오지 않는다 (네트워크 없음)")
    ap.add_argument("--no-auto-check", action="store_true", help="켜 둔 동안 5분마다 새 주문을 확인하지 않는다")
    ap.add_argument("--dry-launch", default="", help="개발용 — Illustrator 를 띄우지 않고 실행 인자를 이 폴더에 JSON 으로 남긴다")
    a = ap.parse_args(argv)
    global TOKEN, PROJECTS_DIR, DRY_LAUNCH_DIR
    if a.dry_launch:
        DRY_LAUNCH_DIR = os.path.abspath(a.dry_launch)
    if a.token:
        TOKEN = a.token
    if a.projects:
        PROJECTS_DIR = os.path.abspath(a.projects)
    port = a.port or free_port()
    srv = HTTPServer(("127.0.0.1", port), Handler)   # 로컬에서만 접근 가능
    url = "http://127.0.0.1:%d/?t=%s" % (port, TOKEN)
    if not a.no_refresh:
        run_job(job_refresh, "주문 목록 불러오는 중…")
        if not a.no_auto_check:
            AUTO_CHECK["on"] = True
            threading.Thread(target=auto_check_loop, daemon=True).start()
    # 파이프로 넘길 때 버퍼링돼서 URL 이 안 보이는 일이 없게 즉시 내보낸다.
    print("Everstory 주문 받기", flush=True)
    print("  브라우저에서 열림: %s" % url, flush=True)
    print("  이 창을 닫거나 Ctrl+C 를 누르면 종료됩니다.", flush=True)
    if not a.no_browser:
        threading.Timer(0.4, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\n종료합니다.")


if __name__ == "__main__":
    main()
