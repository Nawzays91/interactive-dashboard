"""Rebuild the data files and pages from a fresh export of the Google Sheet.

Usage:
    python3 scripts/build.py            # uses data/sheet1-export.csv
    python3 scripts/build.py --download # fetches Sheet1 as CSV first (sheet must be viewable by link)

Writes data/breakdowns.csv, data/breakdowns.json, index.html (standalone dashboard, both tabs;
LGBNET data comes from data/lgbnet.json, made by scripts/build_lgbnet.py)
and chat/index.html (claude.ai chat page).
"""
import base64
import csv
import datetime
import json
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHEET_ID = "1wQREUZmY-9PaH9iTlQ8j991_eu8WbZ5bW2xe3vWK3X8"
EXPORT = ROOT / "data" / "sheet1-export.csv"
CHAT_URL = "https://claude.ai/artifact/9cG7ibGCENoHr1jXR2eVJa"


def download():
    url = f"https://docs.google.com/spreadsheets/d/{SHEET_ID}/gviz/tq?tqx=out:csv"
    with urllib.request.urlopen(url) as r:
        EXPORT.write_bytes(r.read())


FIRST_YEAR = 2026  # this tab is "from MP 2026": records dated earlier are left out
MONTHS = {m: i + 1 for i, m in enumerate(["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"])}


def sheet_date(d):
    """Sheet date -> YYYY-MM-DD, or "" if unreadable. Accepts 3/1/2026 (day first; month first only
    when that is the sole valid reading), 1-Jan-2026, 19 November, 2025 and 2026-01-03.
    Same rules as sheetDate() in the page."""
    d = " ".join(d.split())
    m = re.fullmatch(r"(\d{1,2})/(\d{1,2})/(\d{4})", d)
    if m:
        dd, mm, yy = int(m[1]), int(m[2]), int(m[3])
        if mm > 12 and dd <= 12:
            dd, mm = mm, dd
    elif m := re.fullmatch(r"(\d{1,2})[- ]([A-Za-z]+)[-, ]+(\d{4})", d):
        dd, mm, yy = int(m[1]), MONTHS.get(m[2][:3].lower(), 0), int(m[3])
    elif m := re.fullmatch(r"(\d{4})-(\d{2})-(\d{2})", d):
        yy, mm, dd = int(m[1]), int(m[2]), int(m[3])
    else:
        return ""
    return f"{yy:04d}-{mm:02d}-{dd:02d}" if 1 <= mm <= 12 and 1 <= dd <= 31 else ""


def not_cable(row):
    return any(row[k].lower() == "others - not cable" for k in ("Component", "Cause"))


def clean():
    rows = []
    with EXPORT.open(newline="", encoding="utf-8") as f:
        for i, x in enumerate(csv.DictReader(f), 1):
            d = x["Breakdown Date"].strip()
            iso, basis = "", "Unknown"
            if d and sheet_date(d):
                iso, basis = sheet_date(d), "Sheet"
            else:  # TCS numbers look like 0290/20260103/003
                m = re.search(r"/(20\d{6})/", x["TCS Num"])
                if m:
                    s = m.group(1)
                    iso, basis = f"{s[:4]}-{s[4:6]}-{s[6:]}", "From TCS number"
            row = {"No": i}
            for k in ["State", "Station", "Source", "Section Fault", "TCS Num", "Breakdown Date"]:
                row[k] = x[k].strip()
            row.update({"Date": iso, "Date basis": basis, "Month": iso[:7]})
            for k in ["Component", "Cause", "Remarks"]:
                row[k] = " ".join(x[k].split())
            if not_cable(row):  # not a cable breakdown: left out of the dashboard (as in clean() in the page)
                continue
            if iso and int(iso[:4]) < FIRST_YEAR:  # e.g. 2025 records: not part of MP 2026
                continue
            rows.append(row)
    return rows


DEFAULT_LOGO = ('<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#c8371e"/>'
                '<path d="M7 22c3-5 6-5 9 0s6 5 9 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'
                '<path d="M18 5l-5 8h6l-4 6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def logo_html():
    """Use assets/logo.svg/.png/.jpg/.webp if present (built into the page), else the default mark."""
    import base64
    types = {".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}
    for ext, mime in types.items():
        f = ROOT / "assets" / ("logo" + ext)
        if f.exists():
            b64 = base64.b64encode(f.read_bytes()).decode()
            return f'<img src="data:{mime};base64,{b64}" alt="">'
    return DEFAULT_LOGO


def main():
    if "--download" in sys.argv:
        download()
    rows = clean()
    with (ROOT / "data" / "breakdowns.csv").open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    data = json.dumps(rows, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    (ROOT / "data" / "breakdowns.json").write_text(data, encoding="utf-8")

    today = datetime.date.today()
    updated = f"copied {today.day} {today.strftime('%b %Y')}"
    geo = (ROOT / "data" / "geo" / "peninsular-paths.json").read_text(encoding="utf-8")
    site = (ROOT / "src" / "standalone-template.html").read_text(encoding="utf-8")
    site = site.replace("__LOGO__", logo_html())
    font = ROOT / "assets" / "fonts" / "ibm-plex-sans-latin.woff2"  # IBM Plex Sans (SIL OFL, assets/fonts/OFL.txt), built in so it works offline
    site = site.replace("__FONT_FACE__", "@font-face{font-family:'IBM Plex Sans';font-style:normal;font-weight:100 700;font-display:swap;src:url(data:font/woff2;base64,"
                        + base64.b64encode(font.read_bytes()).decode() + ") format('woff2')}")
    site = site.replace("// __SHEET1_REPORT_JS__", (ROOT / "src" / "sheet1-report.js").read_text(encoding="utf-8"))
    site = site.replace("__LGBNET_PANEL__", (ROOT / "src" / "lgbnet-panel.html").read_text(encoding="utf-8"))
    site = site.replace("__LGBNET_JS__", (ROOT / "src" / "lgbnet.js").read_text(encoding="utf-8").replace("// __REPORT_JS__", (ROOT / "src" / "lgbnet-report.js").read_text(encoding="utf-8")))
    site = site.replace("__LGBNET__", (ROOT / "data" / "lgbnet.json").read_text(encoding="utf-8"))
    site = site.replace("__DATA__", data).replace("__GEO__", geo).replace("__UPDATED__", updated).replace("__CHAT__", CHAT_URL)
    (ROOT / "index.html").write_text(site, encoding="utf-8")
    chat = (ROOT / "src" / "chat-template.html").read_text(encoding="utf-8")
    (ROOT / "chat" / "index.html").write_text(chat.replace("__DATA__", data), encoding="utf-8")
    print(f"{len(rows)} records written")


if __name__ == "__main__":
    main()
