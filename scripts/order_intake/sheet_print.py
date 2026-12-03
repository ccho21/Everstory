#!/usr/bin/env python3
"""시트 PDF 를 프린터로 바로 보낸다 — 주문 보드 PDF 칸의 `인쇄` 버튼 (2026-12-03).

Acrobat 인쇄 창에서 매번 고르던 것(용지 크기·용지 종류·품질 …)을 건너뛴다.
**설정은 추측하지 않는다** — 손으로 인쇄했던 작업 하나를 이 Mac 의 인쇄 기록(CUPS)에서 읽어
그 설정을 그대로 다시 쓴다 (`print_profile.json`). 설정을 바꾸고 싶으면 Acrobat 에서 원하는 설정으로
한 번 인쇄한 뒤 다시 읽는다:

    python3 scripts/order_intake/sheet_print.py --capture        # 가장 최근에 손으로 인쇄한 시트 작업
    python3 scripts/order_intake/sheet_print.py --capture --job 775
    python3 scripts/order_intake/sheet_print.py --show           # 지금 적혀 있는 설정

인쇄는 `lp` 로 보낸다 (macOS 에 들어 있다). 표준 라이브러리만 쓴다.
"""
import argparse
import datetime
import json
import os
import re
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
PROFILE_PATH = os.path.join(HERE, "print_profile.json")
PROFILE_VERSION = 1

# 손으로 인쇄한 시트 작업 = 이름이 …_sheetNN.pdf 이고 Acrobat 이 보낸 것.
SHEET_JOB_RE = re.compile(r"_sheet\d+\.pdf$", re.I)
SHEET_JOB_APP = "Acrobat"

# 인쇄 기록에서 가져오는 것 — 드라이버 설정(EPIJ…)·용지·색 처리·크기 맞춤. 작업 번호·시각·사용자 같은 것은 가져오지 않는다.
KEEP_PREFIXES = ("EPIJ", "EPSON.PrintModule.Setting.", "AP_", "APCustom", "com.apple.print.PageToPaperMapping")
KEEP_KEYS = ("media", "MediaType", "Resolution", "ColorModel", "Duplex", "sides", "cupsBorderlessScalingFactor",
             "PaperInfoIsSuggested..b.", "com.apple.print.PrintSettings.PMColorSpaceModel..n.",
             "com.apple.print.PrintSettings.PMDuplexing..n.", "com.apple.print.PrinterInfo.PMColorDeviceID..n.")
DROP_KEYS = ("EPSON.PrintModule.Setting.HostName",)        # 컴퓨터 이름 — 인쇄에 필요 없고 저장소에 남길 것이 아니다
# 화면에 보여 줄 요약 (드라이버 옵션 → 사람이 읽는 이름은 프린터의 PPD 에서 찾는다).
SUMMARY_KEYS = (("mediaType", "EPIJ_Medi"), ("quality", "EPIJ_Qual"))

_GET_JOB = """{
OPERATION Get-Job-Attributes
GROUP operation-attributes-tag
ATTR charset attributes-charset utf-8
ATTR language attributes-natural-language en
ATTR uri job-uri $uri
ATTR keyword requested-attributes all
}
"""
_ATTR_RE = re.compile(r"^\s+(\S+) \([^)]*\) = (.*)$", re.M)
_REQUEST_RE = re.compile(r"request id is (\S+)")


def _run(cmd, timeout=30):
    """(코드, stdout, stderr). 실행 파일이 없거나 시간이 넘으면 코드 -1."""
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    except (OSError, subprocess.TimeoutExpired) as e:
        return -1, "", str(e)
    return r.returncode, r.stdout, r.stderr


def default_printer():
    code, out, _ = _run(["lpstat", "-d"])
    m = re.search(r":\s*(\S+)\s*$", out.strip()) if code == 0 else None
    return m.group(1) if m else ""


def printer_ready(printer):
    """그 이름의 프린터가 이 Mac 에 등록돼 있고 받는 중인가 (꺼져 있어도 등록돼 있으면 대기열에 쌓인다)."""
    if not printer:
        return False
    code, out, _ = _run(["lpstat", "-p", printer])
    return code == 0 and "disabled" not in out


def completed_jobs(printer):
    """끝난 작업 번호들 (작은 것부터)."""
    code, out, _ = _run(["lpstat", "-W", "completed", "-o", printer])
    if code != 0:
        return []
    return sorted(set(int(n) for n in re.findall(r"^%s-(\d+)\s" % re.escape(printer), out, re.M)))


def job_attrs(job):
    """작업 하나의 속성 전부 → {이름: 값}. 못 읽으면 {}."""
    fd, test = tempfile.mkstemp(suffix=".test")
    try:
        with os.fdopen(fd, "w") as f:
            f.write(_GET_JOB)
        code, out, _ = _run(["ipptool", "-tv", "ipp://localhost/jobs/%d" % int(job), test])
    finally:
        try:
            os.remove(test)
        except OSError:
            pass
    return dict(_ATTR_RE.findall(out))


def pick_options(attrs):
    """작업 속성 → 다시 보낼 설정만 (이름 순)."""
    out = {}
    for k in sorted(attrs):
        v = attrs[k]
        if k in DROP_KEYS or v == "":
            continue
        if k in KEEP_KEYS or k.startswith(KEEP_PREFIXES):
            out[k] = v
    return out


def ppd_label(printer, option, value):
    """드라이버 옵션 값의 이름 (예: EPIJ_Medi 92 → Ultra Premium Photo Paper Glossy). 못 찾으면 값 그대로."""
    try:
        with open("/etc/cups/ppd/%s.ppd" % printer, "r", encoding="latin-1") as f:
            m = re.search(r"^\*%s %s/([^:]*):" % (re.escape(option), re.escape(str(value))), f.read(), re.M)
    except OSError:
        m = None
    if not m:
        return str(value)
    return re.sub(r"<([0-9A-Fa-f]{2})>", lambda h: chr(int(h.group(1), 16)), m.group(1)).strip()


def is_sheet_job(attrs):
    name = attrs.get("com.apple.print.JobInfo.PMJobName") or attrs.get("job-name") or ""
    return bool(SHEET_JOB_RE.search(name)) and attrs.get("ApplicationBundleName") == SHEET_JOB_APP \
        and attrs.get("job-state") == "completed"


def capture(printer=None, job=None, look_back=40):
    """손으로 인쇄한 시트 작업의 설정 → 프로파일. job 을 안 주면 가장 최근 것. 못 찾으면 ValueError."""
    printer = printer or default_printer()
    if not printer:
        raise ValueError("기본 프린터가 없어요.")
    attrs = {}
    if job is not None:
        attrs = job_attrs(job)
        if not attrs:
            raise ValueError("작업 %s 을 인쇄 기록에서 못 읽었어요." % job)
    else:
        for j in reversed(completed_jobs(printer)[-look_back:]):
            a = job_attrs(j)
            if is_sheet_job(a):
                attrs, job = a, j
                break
        if not attrs:
            raise ValueError("Acrobat 으로 인쇄한 시트 작업(…_sheetNN.pdf)을 인쇄 기록에서 못 찾았어요.")
    options = pick_options(attrs)
    if not options.get("media"):
        raise ValueError("그 작업에 용지 크기가 없어요.")
    summary = {"paper": options["media"]}
    for label, key in SUMMARY_KEYS:
        if key in options:
            summary[label] = ppd_label(printer, key, options[key])
    return {"version": PROFILE_VERSION, "printer": printer, "fromJob": int(job),
            "fromJobName": attrs.get("com.apple.print.JobInfo.PMJobName") or "",
            "capturedAt": datetime.datetime.now().replace(microsecond=0).isoformat(),
            "summary": summary, "options": options}


def load(path=None):
    """적혀 있는 프로파일. 없거나 모양이 틀리면 None."""
    try:
        with open(path or PROFILE_PATH, "r", encoding="utf-8") as f:
            p = json.load(f)
    except (OSError, ValueError):
        return None
    if not isinstance(p, dict) or not p.get("printer") or not isinstance(p.get("options"), dict) or not p["options"].get("media"):
        return None
    return p


def save(profile, path=None):
    with open(path or PROFILE_PATH, "w", encoding="utf-8") as f:
        json.dump(profile, f, ensure_ascii=False, indent=1, sort_keys=True)
        f.write("\n")


def summary_text(profile):
    s = (profile or {}).get("summary") or {}
    return " · ".join(str(s[k]) for k in ("paper", "mediaType", "quality") if s.get(k))


def _opt(key, value):
    """lp 의 -o 값 하나. 빈칸이 든 값은 따옴표로 싼다 (lp 가 빈칸에서 옵션을 나눈다)."""
    value = str(value)
    if re.search(r"\s", value):
        quote = "'" if '"' in value else '"'
        return "%s=%s%s%s" % (key, quote, value, quote)
    return "%s=%s" % (key, value)


def lp_command(profile, pdf, title, hold=False):
    """보낼 명령 (리스트). hold = 대기열에 붙잡아 두기만 (종이 없이 확인할 때)."""
    cmd = ["lp", "-d", profile["printer"], "-t", title]
    for k in sorted(profile["options"]):
        cmd += ["-o", _opt(k, profile["options"][k])]
    if hold:
        cmd += ["-o", "job-hold-until=indefinite"]
    return cmd + ["--", pdf]


def send(profile, pdf, title=None, hold=False):
    """PDF 를 프린터로 보낸다 → 작업 이름 (예: EPSON_ET_8500_Series-776). 실패하면 ValueError."""
    code, out, err = _run(lp_command(profile, pdf, title or os.path.basename(pdf), hold), timeout=120)
    m = _REQUEST_RE.search(out)
    if code != 0 or not m:
        raise ValueError("프린터로 못 보냈어요: %s" % (err.strip() or out.strip() or "lp 가 답하지 않았어요"))
    return m.group(1)


def main(argv=None):
    ap = argparse.ArgumentParser(description="시트 인쇄 설정 — 손으로 인쇄한 작업에서 읽어 온다")
    ap.add_argument("--capture", action="store_true", help="인쇄 기록에서 설정을 읽어 print_profile.json 에 적는다")
    ap.add_argument("--job", type=int, help="읽을 작업 번호 (안 주면 가장 최근에 Acrobat 으로 인쇄한 시트)")
    ap.add_argument("--printer", help="프린터 이름 (안 주면 기본 프린터)")
    ap.add_argument("--show", action="store_true", help="지금 적혀 있는 설정")
    a = ap.parse_args(argv)
    if a.capture:
        try:
            p = capture(a.printer, a.job)
        except ValueError as e:
            print("✗ %s" % e)
            return 1
        save(p)
        print("적었어요: %s — %s (작업 %d · 옵션 %d개)" % (p["printer"], summary_text(p), p["fromJob"], len(p["options"])))
        return 0
    p = load()
    if not p:
        print("아직 설정이 없어요 — Acrobat 으로 시트를 한 번 인쇄한 뒤 --capture")
        return 1
    print("%s — %s (작업 %s 에서 · %s)" % (p["printer"], summary_text(p), p.get("fromJob"), p.get("capturedAt")))
    return 0


if __name__ == "__main__":
    sys.exit(main())
