# Load Flow (Power Flow) in ETAP

## Purpose

Find steady-state bus voltages, branch flows, losses and equipment loading for each operating scenario. Basis for transformer and cable sizing, tap selection, capacitor sizing and generator dispatch.

## ETAP setup (all versions)

1. Switch to **Load Flow Analysis** mode (toolbar icon or Mode menu).
2. Create or edit a **Study Case**:
   - Method: Newton-Raphson (default, robust), Adaptive Newton-Raphson (difficult systems), Fast-Decoupled, Accelerated Gauss-Seidel (radial/small systems).
   - Max iterations and precision (defaults are usually fine, for example precision 0.0001 pu).
   - Loading: choose Loading Category and Generation Category, apply diversity factors if needed (global or per bus max/min).
   - Initial conditions: use bus voltages or fixed 1.0 pu.
   - Adjustments: transformer impedance tolerance, cable resistance temperature correction, overload heater, etc.
   - Alert page: set Marginal and Critical limits for bus voltage, cable, transformer, generator loading.
3. Choose Configuration Status (Normal, Emergency, etc.).
4. Run, then check the **Alert View** first, then the one-line results, then the Report Manager output.

## Scenarios to run

| Scenario | Why |
|---|---|
| Normal maximum load | Equipment loading, minimum voltages |
| Minimum load (light load) | Overvoltage, capacitor overcompensation |
| Contingency / N-1 (one transformer or feeder out) | Redundancy check |
| Generator only (islanded) | Backup mode |
| Future expansion | Spare capacity |

Use Scenario Wizard and Study Wizard (available in most versions since ETAP 7/12) to run batches.

## Typical acceptance criteria (confirm with project spec)

| Item | Normal | Emergency / contingency |
|---|---|---|
| Bus voltage | 95 to 105 % | 90 to 110 % |
| Transformer loading | ≤ 100 % of ONAN (or ONAF if fans are reliable) | ≤ 100 % of ONAF, short-term overload per IEC 60076-7 / IEEE C57.91 |
| Cable loading | ≤ 100 % of derated ampacity | ≤ 100 % |
| Generator | within capability curve, PF limits | within capability curve |
| Power factor at PCC | as required by utility (PLN typically requires PF ≥ 0.85, confirm the tariff rule) | |

ANSI C84.1 Range A for 120 V base is 114 to 126 V service voltage (±5 %) with lower utilization limit. IEC 60038 gives ±10 % for LV supply. Projects usually use tighter internal criteria such as ±5 %.

## Interpreting results

- Low voltage at far buses: check cable size and length, transformer tap, upstream voltage, high reactive load.
- High voltage at light load: capacitors not switched off, tap too high, cable charging on long MV cables.
- High losses: undersized cables, low PF, long LV feeders.
- Generator Q at limit: the generator is holding voltage, so more reactive support may be needed.

## Fixes

| Problem | Typical fixes |
|---|---|
| Undervoltage | Raise transformer tap (more secondary voltage), add capacitor, larger cable, shorter route, LTC, relocate transformer closer to load |
| Overvoltage | Lower tap, switch capacitors off at light load, automatic capacitor bank |
| Overload | Upgrade equipment, transfer load, enable cooling stage, parallel cable |
| Low PF | Capacitor bank or active filter sized with `etap_calc.py pf` |

## Hand check

Voltage drop on a feeder: `python scripts/etap_calc.py vdrop --kv 0.4 --amps 300 --length-m 120 --r-ohm-km 0.153 --x-ohm-km 0.08 --pf 0.85`

Capacitor size for PF correction: `python scripts/etap_calc.py pf --kw 800 --pf-from 0.78 --pf-to 0.95`

Expect hand-check voltage drop within a few tenths of a percent of ETAP if R, X and current match.
