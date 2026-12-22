#!/usr/bin/env python3
"""Hand-check calculations to verify ETAP results.

Pure Python, no dependencies. Each subcommand prints its inputs and result.
These are simplified textbook methods for sanity checks, not replacements
for the full ETAP study.

Examples:
  python etap_calc.py base --mva 100 --kv 20
  python etap_calc.py xfmr-fault --mva 2.5 --z-pct 6 --kv 0.4 --source-mva 500
  python etap_calc.py mva-series --mva 500 41.7 25
  python etap_calc.py iec-peak --ik-ka 50 --xr 8
  python etap_calc.py vdrop --kv 0.4 --amps 300 --length-m 120 --r-ohm-km 0.153 --x-ohm-km 0.08 --pf 0.85
  python etap_calc.py cable-sc --ka 25 --time-s 0.5 --k 143
  python etap_calc.py pf --kw 800 --pf-from 0.78 --pf-to 0.95
  python etap_calc.py resonance --sc-mva 30 --qc-mvar 1.2
  python etap_calc.py motor-dip --sc-mva 25 --motor-kw 250 --lrc-pct 600 --pf 0.88 --eff 0.95
  python etap_calc.py relay --curve iec-si --tms 0.1 --multiple 10
  python etap_calc.py touch-step --rho 100 --rho-s 3000 --hs 0.1 --ts 0.5 --weight 50
  python etap_calc.py grid-r --rho 100 --area-m2 2500 --length-m 1200 --depth-m 0.6
  python etap_calc.py zconv --z-pu 0.06 --mva-old 2.5 --mva-new 100 --kv-old 20 --kv-new 20
"""
import argparse
import math
import sys

SQ3 = math.sqrt(3)


def out(title, rows):
    print(f"== {title} ==")
    w = max(len(k) for k, _ in rows)
    for k, v in rows:
        print(f"  {k.ljust(w)} : {v}")


def f(x, n=4):
    return f"{x:.{n}g}" if abs(x) >= 1e4 or (abs(x) < 1e-3 and x != 0) else f"{x:.{n}f}".rstrip("0").rstrip(".")


def cmd_base(a):
    ib = a.mva * 1e3 / (SQ3 * a.kv)
    zb = a.kv ** 2 / a.mva
    out("Per-unit base", [("MVA base", a.mva), ("kV base", a.kv),
                          ("I base (A)", f(ib)), ("Z base (ohm)", f(zb))])


def cmd_zconv(a):
    z_new = a.z_pu * (a.mva_new / a.mva_old) * (a.kv_old / a.kv_new) ** 2
    out("Impedance base change", [("Z old (pu)", a.z_pu), ("Z new (pu)", f(z_new, 6))])


def cmd_xfmr_fault(a):
    z_x = (a.z_pct / 100) / a.mva            # pu on 1 MVA
    z_s = 0.0 if a.source_mva <= 0 else 1.0 / a.source_mva
    s_fault = 1.0 / (z_x + z_s)              # MVA
    i_ka = s_fault / (SQ3 * a.kv) * a.c
    flc = a.mva * 1e3 / (SQ3 * a.kv)
    out("Transformer secondary 3-phase fault (no motor contribution)", [
        ("Transformer", f"{a.mva} MVA, {a.z_pct} %Z, {a.kv} kV"),
        ("Source SC MVA", "infinite" if a.source_mva <= 0 else a.source_mva),
        ("Voltage factor c", a.c),
        ("Fault MVA", f(s_fault)),
        ("Ik (kA sym)", f(i_ka)),
        ("Transformer FLA (A)", f(flc)),
    ])


def cmd_mva_series(a):
    tot = 1.0 / sum(1.0 / m for m in a.mva)
    rows = [("Series MVA values", ", ".join(str(m) for m in a.mva)), ("Combined fault MVA", f(tot))]
    if a.kv:
        rows.append(("Ik at kV (kA)", f(tot / (SQ3 * a.kv))))
    out("MVA method (series elements)", rows)


def cmd_iec_peak(a):
    kappa = 1.02 + 0.98 * math.exp(-3.0 / a.xr)
    ip = kappa * math.sqrt(2) * a.ik_ka
    out("IEC 60909 peak current", [("Ik'' (kA)", a.ik_ka), ("X/R", a.xr),
                                   ("kappa", f(kappa)), ("ip (kA peak)", f(ip))])


def cmd_vdrop(a):
    phi = math.acos(a.pf)
    l_km = a.length_m / 1000 / a.parallel
    k = SQ3 if a.phases == 3 else 2.0
    dv = k * a.amps * l_km * (a.r_ohm_km * math.cos(phi) + a.x_ohm_km * math.sin(phi))
    v = a.kv * 1000
    out("Voltage drop", [("System", f"{a.phases}-phase, {a.kv} kV"),
                         ("Current (A)", a.amps), ("Length (m)", a.length_m),
                         ("Parallel runs", a.parallel),
                         ("dV (V)", f(dv)), ("dV (%)", f(100 * dv / v))])


def cmd_cable_sc(a):
    s = a.ka * 1000 * math.sqrt(a.time_s) / a.k
    out("Cable short-circuit withstand (adiabatic)", [
        ("I (kA)", a.ka), ("t (s)", a.time_s), ("k", a.k), ("S min (mm2)", f(s))])


def cmd_pf(a):
    q = a.kw * (math.tan(math.acos(a.pf_from)) - math.tan(math.acos(a.pf_to)))
    out("Power factor correction", [("P (kW)", a.kw), ("PF from", a.pf_from),
                                    ("PF to", a.pf_to), ("Q needed (kvar)", f(q))])


def cmd_resonance(a):
    h = math.sqrt(a.sc_mva / a.qc_mvar)
    out("Parallel resonance (capacitor vs system)", [
        ("SC MVA", a.sc_mva), ("Qc (Mvar)", a.qc_mvar), ("Resonant order h", f(h)),
        ("Resonant freq (Hz)", f(h * a.freq))])


def cmd_motor_dip(a):
    s_run = a.motor_kw / (a.pf * a.eff) / 1000          # MVA
    s_start = s_run * a.lrc_pct / 100 * a.start_factor
    v = a.sc_mva / (a.sc_mva + s_start)
    out("Approximate motor starting voltage (screening)", [
        ("Source SC MVA at bus", a.sc_mva), ("Motor running kVA", f(s_run * 1000)),
        ("Starting kVA", f(s_start * 1000)), ("Bus voltage during start (%)", f(100 * v)),
        ("Dip (%)", f(100 * (1 - v)))])


CURVES = {
    "iec-si": ("iec", 0.14, 0.02, 0), "iec-vi": ("iec", 13.5, 1, 0),
    "iec-ei": ("iec", 80, 2, 0), "iec-lti": ("iec", 120, 1, 0),
    "ieee-mi": ("ieee", 0.0515, 0.02, 0.114), "ieee-vi": ("ieee", 19.61, 2, 0.491),
    "ieee-ei": ("ieee", 28.2, 2, 0.1217),
}


def cmd_relay(a):
    fam, k, p, b = CURVES[a.curve]
    m = a.multiple
    if m <= 1:
        sys.exit("Multiple of pickup must be > 1")
    t = a.tms * k / (m ** p - 1) if fam == "iec" else a.tms * (k / (m ** p - 1) + b)
    out("Inverse time overcurrent", [("Curve", a.curve), ("TMS / TD", a.tms),
                                     ("I / Is", m), ("Trip time (s)", f(t))])


def cmd_touch_step(a):
    cs = 1.0 if a.hs <= 0 else 1 - 0.09 * (1 - a.rho / a.rho_s) / (2 * a.hs + 0.09)
    kk = 0.116 if a.weight == 50 else 0.157
    et = (1000 + 1.5 * cs * a.rho_s) * kk / math.sqrt(a.ts)
    es = (1000 + 6 * cs * a.rho_s) * kk / math.sqrt(a.ts)
    out(f"IEEE 80 tolerable voltages ({a.weight} kg)", [
        ("Cs", f(cs)), ("E touch (V)", f(et)), ("E step (V)", f(es))])


def cmd_grid_r(a):
    A, L, h = a.area_m2, a.length_m, a.depth_m
    rg = a.rho * (1 / L + 1 / math.sqrt(20 * A) * (1 + 1 / (1 + h * math.sqrt(20 / A))))
    rows = [("Rg Sverak (ohm)", f(rg))]
    if a.ig_a:
        rows.append(("GPR (V)", f(rg * a.ig_a)))
    out("IEEE 80 grid resistance", rows)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = p.add_subparsers(dest="cmd", required=True)

    x = s.add_parser("base", help="per-unit base current and impedance")
    x.add_argument("--mva", type=float, required=True); x.add_argument("--kv", type=float, required=True)
    x.set_defaults(fn=cmd_base)

    x = s.add_parser("zconv", help="convert pu impedance to new base")
    for n in ("--z-pu", "--mva-old", "--mva-new", "--kv-old", "--kv-new"):
        x.add_argument(n, type=float, required=True)
    x.set_defaults(fn=cmd_zconv)

    x = s.add_parser("xfmr-fault", help="3-phase fault at transformer secondary")
    x.add_argument("--mva", type=float, required=True); x.add_argument("--z-pct", type=float, required=True)
    x.add_argument("--kv", type=float, required=True)
    x.add_argument("--source-mva", type=float, default=0, help="0 = infinite bus")
    x.add_argument("--c", type=float, default=1.0, help="IEC voltage factor (1.0 for ANSI style)")
    x.set_defaults(fn=cmd_xfmr_fault)

    x = s.add_parser("mva-series", help="MVA method, series elements")
    x.add_argument("--mva", type=float, nargs="+", required=True); x.add_argument("--kv", type=float)
    x.set_defaults(fn=cmd_mva_series)

    x = s.add_parser("iec-peak", help="IEC 60909 kappa and peak current")
    x.add_argument("--ik-ka", type=float, required=True); x.add_argument("--xr", type=float, required=True)
    x.set_defaults(fn=cmd_iec_peak)

    x = s.add_parser("vdrop", help="feeder voltage drop")
    x.add_argument("--kv", type=float, required=True); x.add_argument("--amps", type=float, required=True)
    x.add_argument("--length-m", type=float, required=True)
    x.add_argument("--r-ohm-km", type=float, required=True); x.add_argument("--x-ohm-km", type=float, default=0.08)
    x.add_argument("--pf", type=float, default=0.85); x.add_argument("--phases", type=int, choices=[1, 3], default=3)
    x.add_argument("--parallel", type=int, default=1)
    x.set_defaults(fn=cmd_vdrop)

    x = s.add_parser("cable-sc", help="minimum cable size for short circuit")
    x.add_argument("--ka", type=float, required=True); x.add_argument("--time-s", type=float, required=True)
    x.add_argument("--k", type=float, default=143)
    x.set_defaults(fn=cmd_cable_sc)

    x = s.add_parser("pf", help="kvar needed for PF correction")
    x.add_argument("--kw", type=float, required=True); x.add_argument("--pf-from", type=float, required=True)
    x.add_argument("--pf-to", type=float, required=True)
    x.set_defaults(fn=cmd_pf)

    x = s.add_parser("resonance", help="capacitor parallel resonance order")
    x.add_argument("--sc-mva", type=float, required=True); x.add_argument("--qc-mvar", type=float, required=True)
    x.add_argument("--freq", type=float, default=50)
    x.set_defaults(fn=cmd_resonance)

    x = s.add_parser("motor-dip", help="approximate voltage dip at motor start")
    x.add_argument("--sc-mva", type=float, required=True); x.add_argument("--motor-kw", type=float, required=True)
    x.add_argument("--lrc-pct", type=float, default=600); x.add_argument("--pf", type=float, default=0.85)
    x.add_argument("--eff", type=float, default=0.93)
    x.add_argument("--start-factor", type=float, default=1.0, help="e.g. 0.33 star-delta, k^2 autotransformer")
    x.set_defaults(fn=cmd_motor_dip)

    x = s.add_parser("relay", help="inverse time relay trip time")
    x.add_argument("--curve", choices=sorted(CURVES), required=True)
    x.add_argument("--tms", type=float, required=True); x.add_argument("--multiple", type=float, required=True)
    x.set_defaults(fn=cmd_relay)

    x = s.add_parser("touch-step", help="IEEE 80 tolerable touch and step voltage")
    x.add_argument("--rho", type=float, required=True, help="soil resistivity ohm-m")
    x.add_argument("--rho-s", type=float, required=True, help="surface layer resistivity ohm-m")
    x.add_argument("--hs", type=float, default=0.1, help="surface layer thickness m")
    x.add_argument("--ts", type=float, required=True, help="shock duration s")
    x.add_argument("--weight", type=int, choices=[50, 70], default=50)
    x.set_defaults(fn=cmd_touch_step)

    x = s.add_parser("grid-r", help="IEEE 80 Sverak grid resistance")
    x.add_argument("--rho", type=float, required=True); x.add_argument("--area-m2", type=float, required=True)
    x.add_argument("--length-m", type=float, required=True, help="total buried conductor length")
    x.add_argument("--depth-m", type=float, default=0.5); x.add_argument("--ig-a", type=float)
    x.set_defaults(fn=cmd_grid_r)

    a = p.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
