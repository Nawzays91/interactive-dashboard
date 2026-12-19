"""Pack the LGBNET tab into data/lgbnet.json for the dashboard.

Usage:
    python3 scripts/build_lgbnet.py --download   # fetch the needed LGBNET columns, then pack
    python3 scripts/build_lgbnet.py              # pack data/lgbnet-export.csv (not committed: it is ~6 MB)

The cleaning here must match cleanG() in src/standalone-template.html, which does the
same to the live sheet in the browser.
"""
import csv
import json
import math
import pathlib
import re
import sys
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHEET_ID = "1wQREUZmY-9PaH9iTlQ8j991_eu8WbZ5bW2xe3vWK3X8"
EXPORT = ROOT / "data" / "lgbnet-export.csv"
OUT = ROOT / "data" / "lgbnet.json"
# State, Station, DateTimeStart, kV, Installation, Equipment, Component, FailureMode, FailureCause, CustInt, IntDur, SaidiTNB,
# then InsulationType, Substation, Feeder, SupplySourceName, SupplyFeederName, Size, Manufacturer, YearManufacturer, ReportNo (TCS number)
QUERY = "select B,D,G,H,L,Y,Z,AD,AE,AI,AG,BW,N,O,P,S,T,AA,AB,AC,F"
URL = f"https://docs.google.com/spreadsheets/d/{SHEET_ID}/gviz/tq?tqx=out:csv&sheet=LGBNET&tq=" + urllib.parse.quote(QUERY)
DIMS = ["s", "st", "kv", "i", "e", "co", "mo", "c", "it", "ss", "fd", "so", "sf", "sz", "mf", "ym"]


def nr(v):
    v = (v or "").strip()
    return "Not recorded" if v in ("", "-", "NA") else v


def tx(v):
    """Detail text: trimmed, with blank-like placeholders as empty."""
    v = " ".join((v or "").split())
    return "" if v in ("-", "NA", "None") else v


def num(v):
    try:
        n = float(v)
    except (TypeError, ValueError):
        return 0
    if not math.isfinite(n):
        return 0
    return int(n) if n.is_integer() else n


def clean(x):
    m = re.match(r"^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})", (x.get("DateTimeStart") or "").strip())
    if not m:
        return None
    return {
        "d": f"{m[1]}-{m[2]}-{m[3]}", "t": f"{int(m[4]):02d}:{m[5]}", "y": int(m[1]), "m": int(m[2]),
        "s": nr(x.get("State")), "st": nr(x.get("Station")), "kv": (x.get("kV") or "").strip() or "Unknown",
        "i": nr(x.get("Installation")), "e": nr(x.get("Equipment")), "co": nr(x.get("Component")),
        "mo": nr(x.get("FailureMode")), "c": nr(x.get("FailureCause")),
        "cu": num(x.get("CustInt")), "du": num(x.get("IntDur")),
        "sa": math.floor(float(num(x.get("SaidiTNB"))) * 1e6 + 0.5),  # SAIDI x 1e6, rounded like JS Math.round
        "it": tx(x.get("InsulationType")), "ss": tx(x.get("Substation")), "fd": tx(x.get("Feeder")),
        "so": tx(x.get("SupplySourceName")), "sf": tx(x.get("SupplyFeederName")), "sz": tx(x.get("Size")),
        "mf": tx(x.get("Manufacturer")), "ym": tx(x.get("YearManufacturer")), "tcs": (x.get("ReportNo") or "").strip(),
    }


def dedupe(rows):
    """A TCS number (ReportNo) entered more than once is one breakdown re-entered until it was right:
    keep its last row in the sheet. Rows without a TCS number are all kept. Same as dedupeG() in src/lgbnet.js."""
    last = {r["tcs"]: i for i, r in enumerate(rows) if r["tcs"]}
    out = [r for i, r in enumerate(rows) if not r["tcs"] or last[r["tcs"]] == i]
    if len(out) < len(rows):
        print(f"LGBNET: {len(rows) - len(out)} earlier rows of a repeated TCS number left out")
    return out


def main():
    if "--download" in sys.argv:
        with urllib.request.urlopen(URL) as r:
            EXPORT.write_bytes(r.read())
    csv.field_size_limit(10**9)
    with EXPORT.open(newline="", encoding="utf-8") as f:
        rows = [r for r in map(clean, csv.DictReader(f)) if r]
    rows = dedupe(rows)
    dims = {k: [] for k in DIMS}
    index = {k: {} for k in DIMS}
    packed = []
    for r in rows:
        out = [int(r["d"].replace("-", "")), int(r["t"].replace(":", ""))]
        for k in DIMS:
            v = r[k]
            if v not in index[k]:
                index[k][v] = len(dims[k])
                dims[k].append(v)
            out.append(index[k][v])
        out += [r["cu"], r["du"], r["sa"]]  # row = [date, time, one index per DIMS entry, cu, du, sa]: see decode() in src/lgbnet.js
        packed.append(out)
    OUT.write_text(json.dumps({"dims": dims, "rows": packed}, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c"), encoding="utf-8")
    print(f"LGBNET: {len(packed)} records packed, {OUT.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
